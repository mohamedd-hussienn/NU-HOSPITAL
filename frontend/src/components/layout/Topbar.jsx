import { Bell, LogOut, Menu, RefreshCw, UserCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";

import Button from "../ui/Button";
import { useAuthStore } from "../../store/authStore";
import { useUserStore } from "../../store/userStore";
import { roleLabel } from "../../utils/roles";

export default function Topbar({ title, notifications = [] }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const notificationsOpen = useUserStore((state) => state.notificationsOpen);
  const setNotificationsOpen = useUserStore((state) => state.setNotificationsOpen);
  const setSidebarOpen = useUserStore((state) => state.setSidebarOpen);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-slate-950">{title}</p>
            <p className="text-xs text-slate-500">{roleLabel(user?.role)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* <Button className="hidden sm:inline-flex" onClick={() => queryClient.invalidateQueries()} variant="secondary">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button> */}
          <div className="relative">
            <button
              className={clsx(
                "relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100",
                notificationsOpen && "bg-clinic-50 text-clinic-700"
              )}
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 mt-3 w-80 rounded-lg border border-slate-200 bg-white p-2 shadow-soft">
                <div className="px-3 py-2 text-sm font-semibold text-slate-950">Notifications</div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length ? (
                    notifications.map((item) => (
                      <div className="rounded-lg px-3 py-2 hover:bg-slate-50" key={item.id}>
                        <p className="text-sm font-medium text-slate-800">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
                      </div>
                    ))
                  ) : (
                    <p className="px-3 py-6 text-center text-sm text-slate-500">No new updates.</p>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 sm:flex">
            <UserCircle className="h-5 w-5 text-clinic-600" />
            <div className="max-w-36">
              <p className="truncate text-sm font-semibold text-slate-800">{user?.full_name || user?.username}</p>
            </div>
          </div>
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
