using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Se Correr o Bicho Pega")]
[assembly: AssemblyProduct("Lagoa de Maio")]

static class Jogar {
    [STAThread]
    static void Main() {
        try {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string system = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string x86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string browser = Array.Find(new [] {
                Path.Combine(system, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(x86, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(local, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(x86, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(system, @"Microsoft\Edge\Application\msedge.exe")
            }, File.Exists);
            if (browser == null) throw new Exception("O jogo precisa do Chrome ou Edge instalado.");
            string root = Path.Combine(local, "LagoaDeMaio");
            string profile = Path.Combine(root, "Perfil");
            Directory.CreateDirectory(profile);
            string game = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Jogar.html");
            // Com o pacote inteiro, usa sempre a edição atual. Sozinho, usa a cópia incorporada.
            if (!File.Exists(game)) {
                string cache = Path.Combine(root, "Jogo", Assembly.GetExecutingAssembly().ManifestModule.ModuleVersionId.ToString());
                Directory.CreateDirectory(cache);
                game = Path.Combine(cache, "Jogar.html");
                if (!File.Exists(game)) {
                    using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream("Jogar.html"))
                    using (FileStream output = new FileStream(game, FileMode.CreateNew, FileAccess.Write))
                        input.CopyTo(output);
                }
            }
            var start = new ProcessStartInfo(browser);
            start.UseShellExecute = false;
            start.Arguments = "--user-data-dir=\"" + profile + "\" --no-first-run --no-default-browser-check "
                + "--autoplay-policy=no-user-gesture-required --app=\"" + new Uri(game).AbsoluteUri + "\"";
            Process.Start(start);
        } catch (Exception e) {
            MessageBox.Show(e.Message, "Se Correr o Bicho Pega", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
