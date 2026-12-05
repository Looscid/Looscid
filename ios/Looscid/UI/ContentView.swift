import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            PlaceholderView(title: "Feed", message: "Your feed will appear here.")
                .tabItem { Label("Feed", systemImage: "list.bullet") }
            PlaceholderView(title: "Dreams", message: "Your dreams will appear here.")
                .tabItem { Label("Dreams", systemImage: "sparkles") }
            PlaceholderView(title: "Relays", message: "Relay connections will appear here.")
                .tabItem { Label("Relays", systemImage: "antenna.radiowaves.left.and.right") }
            NavigationStack {
                List {
                    NavigationLink("Restore from backup") {
                        RestoreView()
                    }
                }
                .navigationTitle("Settings")
            }
            .tabItem { Label("Settings", systemImage: "gearshape") }
        }
    }
}

private struct PlaceholderView: View {
    let title: String
    let message: String

    var body: some View {
        NavigationStack {
            ContentUnavailableView(title, systemImage: "tray", description: Text(message))
                .navigationTitle(title)
        }
    }
}
