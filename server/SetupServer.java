import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.file.*;
import java.security.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import static java.nio.file.StandardCopyOption.*;
import static java.nio.file.StandardOpenOption.*;

class SetupServer {
    static final String VERSION = "26.1.2.130";
    static final String INSTALLER_SHA = "69f726f2cb88755cb2a3d1dfb1cd36639594e511af00e5e242ed79122a29723f";
    static final String INSTALLER_URL = "https://maven.neoforged.net/releases/net/neoforged/neoforge/" + VERSION + "/neoforge-" + VERSION + "-installer.jar";
    static final Path MODS = Path.of("mods");
    static final Path WORK = Path.of(".server-setup");
    static final HttpClient CLIENT = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(30)).followRedirects(HttpClient.Redirect.NORMAL).build();

    record Entry(String sha, String filename, String url, String page) {}

    static boolean matches(Path path, String expected) throws Exception {
        if (!Files.isRegularFile(path)) return false;
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new DigestInputStream(Files.newInputStream(path), sha)) {
            input.transferTo(OutputStream.nullOutputStream());
        }
        return HexFormat.of().formatHex(sha.digest()).equals(expected);
    }

    static void download(Path dest, String url, String expected) throws Exception {
        for (int attempt = 1; attempt <= 3; attempt++) {
            Path temp = Files.createTempFile(dest.getParent(), ".download-", ".part");
            try {
                var request = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofMinutes(5))
                    .header("User-Agent","ReForging-Server-Installer/0.78.0").build();
                var result = CLIENT.send(request, HttpResponse.BodyHandlers.ofFile(temp, WRITE, TRUNCATE_EXISTING));
                if (result.statusCode() != 200) throw new IOException("HTTP " + result.statusCode());
                if (!matches(temp, expected)) throw new IOException("SHA-256 mismatch");
                Files.move(temp, dest);
                return;
            } catch (IOException e) {
                if (attempt == 3) throw e;
                Thread.sleep(1000L * attempt);
            } finally {
                Files.deleteIfExists(temp);
            }
        }
    }

    static void installMod(Entry entry) throws Exception {
        Path dest = MODS.resolve(entry.filename());
        if (matches(dest, entry.sha())) return;
        if (Files.exists(dest)) throw new IOException("Existing file has a different SHA-256. Move it out of mods and install the listed file.");
        if (entry.url().equals("MANUAL")) throw new IOException("Download this file from its listed CurseForge page and place it in mods.");
        if (entry.url().equals("BUNDLED")) throw new IOException("Restore the included file from the original server ZIP.");
        download(dest, entry.url(), entry.sha());
    }

    static void setupMods() throws Exception {
        List<Entry> mods = new ArrayList<>();
        for (String line : Files.readAllLines(Path.of("server-mods.tsv"))) {
            if (line.isBlank() || line.startsWith("#")) continue;
            String[] f = line.split("\\t", -1);
            if (f.length != 4 || !f[0].matches("[0-9a-f]{64}") || !f[1].endsWith(".jar")
                || !Path.of(f[1]).getFileName().toString().equals(f[1]) || f[1].contains("\\") || !f[3].startsWith("https://")
                || !(f[2].startsWith("https://") || f[2].equals("MANUAL") || f[2].equals("BUNDLED"))) {
                throw new IOException("Invalid entry in server-mods.tsv");
            }
            mods.add(new Entry(f[0], f[1], f[2], f[3]));
        }
        if (mods.isEmpty()) throw new IOException("Missing mod entries");
        System.out.println("Checking " + mods.size() + " server mods. First-time downloads can take several minutes.");
        var issues = new ConcurrentLinkedQueue<String>();
        try (var pool = Executors.newFixedThreadPool(6)) {
            for (var entry : mods) pool.submit(() -> {
                try { installMod(entry); }
                catch (Exception e) { issues.add(entry.filename() + System.lineSeparator() + "  " + e.getMessage() + System.lineSeparator() + "  " + entry.page()); }
            });
        }
        if (!issues.isEmpty()) {
            issues.stream().sorted().forEach(System.err::println);
            throw new IOException("Resolve the listed files, then run the start script again.");
        }
    }

    static void installLoader() throws Exception {
        Path args = Path.of("libraries/net/neoforged/neoforge", VERSION);
        Path marker = WORK.resolve("neoforge-" + VERSION + ".installed");
        if (Files.isRegularFile(marker) && Files.isRegularFile(args.resolve("win_args.txt"))
                && Files.isRegularFile(args.resolve("unix_args.txt"))) return;
        Path jar = WORK.resolve("neoforge-" + VERSION + "-installer.jar");
        if (Files.exists(jar) && !matches(jar, INSTALLER_SHA)) throw new IOException("Remove the damaged installer at " + jar + " and retry.");
        if (!Files.exists(jar)) download(jar, INSTALLER_URL, INSTALLER_SHA);
        System.out.println("Installing NeoForge " + VERSION + " and the Minecraft server.");
        String java = ProcessHandle.current().info().command().orElseThrow();
        int status = new ProcessBuilder(java, "-jar", jar.toString(), "--installServer").inheritIO().start().waitFor();
        if (status != 0 || !Files.isRegularFile(args.resolve("win_args.txt")) || !Files.isRegularFile(args.resolve("unix_args.txt"))) {
            throw new IOException("NeoForge installation did not complete. Check installer.log and retry.");
        }
        Files.writeString(marker, INSTALLER_SHA + System.lineSeparator());
    }

    public static void main(String[] args) {
        try {
            if (Runtime.version().feature() != 25) throw new IOException("Use a 64-bit Java 25 JDK to run this pack.");
            Files.createDirectories(MODS);
            Files.createDirectories(WORK);
            try (var channel = FileChannel.open(WORK.resolve("setup.lock"), CREATE, WRITE); FileLock lock = channel.tryLock()) {
                if (lock == null) throw new IOException("Another setup is running in this directory.");
                setupMods();
                installLoader();
            }
        } catch (Exception e) {
            System.err.println("Server setup stopped. " + e.getMessage());
            System.exit(1);
        }
    }
}
