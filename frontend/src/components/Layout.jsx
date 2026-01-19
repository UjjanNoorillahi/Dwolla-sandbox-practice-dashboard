import { NavLink } from "react-router-dom";

const navItems = [
  { path: "/", label: "Settings" },
  { path: "/customers", label: "Customers" },
  { path: "/payments", label: "Payments" },
  { path: "/transfers", label: "Transfers" },
  { path: "/webhooks", label: "Webhooks" },
  { path: "/account", label: "My Account" },
  { path: "/visualizer", label: "Visualizer" },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-lg font-semibold">Dwolla Sandbox Practice Dashboard</p>
            <p className="text-sm text-slate-500">Learn the full Dwolla flow end-to-end.</p>
          </div>
          <nav className="flex flex-wrap gap-2 text-sm">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1 ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`
                }
                end={item.path === "/"}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

