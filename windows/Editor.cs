using System;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

sealed class Editor : Form {
    readonly WebView2 view = new WebView2();
    readonly bool test;
    int result = 1;
    readonly Timer timeout = new Timer { Interval = 30000 };
    Editor(bool smoke) {
        test = smoke;
        Text = "Relay 3D • Editor";
        Width = 1500; Height = 940;
        if (!test) WindowState = FormWindowState.Maximized;
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        Shown += Launch;
        timeout.Tick += (s,e) => { result = 3; Close(); };
    }
    async void Launch(object sender, EventArgs args) {
        if(test) timeout.Start();
        try {
            string folder = AppDomain.CurrentDomain.BaseDirectory;
            string html = Path.Combine(folder,"Relay-Collision-Range.html");
            if (!File.Exists(html)) throw new FileNotFoundException("Keep the editor HTML beside RelayEditor.exe.");
            string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Relay3D",test?"TestProfile":"EditorProfile");
            var env = await CoreWebView2Environment.CreateAsync(null,profile);
            await view.EnsureCoreWebView2Async(env);
            var web = view.CoreWebView2;
            web.Settings.AreHostObjectsAllowed = false;
            web.Settings.IsWebMessageEnabled = false;
            web.SetVirtualHostNameToFolderMapping("editor.relay.invalid",folder,CoreWebView2HostResourceAccessKind.DenyCors);
            const string url = "https://editor.relay.invalid/Relay-Collision-Range.html";
            web.NavigationStarting += (s,e) => { if(e.Uri!=url) e.Cancel=true; };
            web.NewWindowRequested += (s,e) => e.Handled=true;
            web.NavigationCompleted += async (s,e) => {
                if (!test) return;
                try {
                    string check = await web.ExecuteScriptAsync("!!(document.querySelector('#view canvas') && document.querySelectorAll('#list button').length && document.getElementById('projects').onclick && window.indexedDB)");
                    result = e.IsSuccess && check=="true" ? 0 : 2;
                } catch { result = 4; }
                Close();
            };
            web.Navigate(url);
        } catch(Exception ex) {
            if(!test) MessageBox.Show(ex.Message,"Relay editor startup");
            Close();
        }
    }
    [STAThread] static int Main(string[] args) {
        Application.EnableVisualStyles();
        using (var editor = new Editor(Array.IndexOf(args,"--smoke-test")>=0)) {
            Application.Run(editor);
            return editor.test ? editor.result : 0;
        }
    }
}
