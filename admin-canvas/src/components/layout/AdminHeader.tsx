import { useState, useEffect, useCallback, useRef } from "react";
import { Bell, Search, ChevronDown, LogOut, Settings, User, CheckCheck, Trash2, AlertTriangle, Info, AlertCircle, Zap, CheckCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { notificationService, NotificationItem } from "@/services/notificationService";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
}

// Map notification module names to their frontend routes
const MODULE_ROUTE_MAP: Record<string, string> = {
  billing: "/billing",
  inventory: "/inventory",
  assets: "/assets",
  feedback: "/feedback",
  emergency: "/emergency",
  appointment: "/appointments",
  appointments: "/appointments",
  lab: "/lab-tests",
  "lab-tests": "/lab-tests",
  radiology: "/radiology",
  pharmacy: "/pharmacy",
  patients: "/patients",
  doctors: "/doctors",
  staff: "/staff",
  rooms: "/rooms",
  icu: "/icu",
  opd: "/opd",
  ipd: "/ipd",
  surgery: "/surgery",
  ambulance: "/ambulance",
  "blood-bank": "/blood-bank",
  discharge: "/discharge",
  diet: "/diet",
  insurance: "/insurance",
  "shift-management": "/shift-management",
  settings: "/settings",
  system: "/settings",
  payroll: "/payroll",
};

const getNotifIcon = (type: string) => {
  switch (type) {
    case 'success': return <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />;
    case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0" />;
    case 'error': return <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />;
    case 'critical': return <Zap className="w-4 h-4 text-red-600 flex-shrink-0" />;
    default: return <Info className="w-4 h-4 text-blue-500 flex-shrink-0" />;
  }
};

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

export function AdminHeader({ title, subtitle }: AdminHeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const [listRes, countRes] = await Promise.all([
        notificationService.getAll({ limit: 30 }),
        notificationService.getUnreadCount(),
      ]);
      setNotifications(listRes?.data || []);
      setUnreadCount(countRes?.data?.count || 0);
    } catch {
      // silent — API might not be available yet
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleNotificationClick = async (n: NotificationItem) => {
    // Mark as read
    if (!n.is_read) {
      try { await notificationService.markRead(n.id); } catch { /* silent */ }
    }

    // Close dropdown
    setDropdownOpen(false);

    // Navigate to the module's page
    const route = MODULE_ROUTE_MAP[n.module];
    if (route) {
      navigate(route);
    }

    // Refresh notifications
    fetchNotifications();
  };

  const handleMarkAllRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await notificationService.markAllRead();
      fetchNotifications();
    } catch { /* silent */ }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await notificationService.delete(id);
      fetchNotifications();
    } catch { /* silent */ }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getInitials = () => {
    if (!user?.email) return "U";
    const parts = user.email.split("@")[0].split(".");
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return user.email.substring(0, 2).toUpperCase();
  };

  const formatRole = (role: string | { name?: string } | null | undefined) => {
    if (!role) return "User";
    const roleName = typeof role === 'string' ? role : role.name || "User";
    return roleName.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <header className="h-20 border-b border-border bg-card px-8 flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search patients, doctors..." className="w-72 pl-10 bg-muted/50 border-border/50 focus:bg-background" />
        </div>

        {/* Notifications Bell with Dropdown */}
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-red-500 text-white border-0 hover:bg-red-600">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[420px] p-0">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-base">Notifications</span>
                {unreadCount > 0 && (
                  <Badge className="bg-red-500 text-white text-[10px] px-1.5 h-5">{unreadCount} new</Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground" onClick={handleMarkAllRead}>
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </Button>
              )}
            </div>

            {/* Scrollable notification list */}
            <div
              ref={scrollRef}
              className="overflow-y-auto"
              style={{ maxHeight: '400px' }}
            >
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  <Bell className="w-10 h-10 mx-auto mb-3 opacity-20" />
                  <p className="font-medium">No notifications</p>
                  <p className="text-xs mt-1">You're all caught up!</p>
                </div>
              ) : (
                notifications.map((n) => {
                  const targetRoute = MODULE_ROUTE_MAP[n.module];
                  return (
                    <div
                      key={n.id}
                      className={`flex items-start gap-3 px-4 py-3 cursor-pointer border-b border-border/50 transition-colors hover:bg-accent/50 ${!n.is_read ? 'bg-accent/20' : ''}`}
                      onClick={() => handleNotificationClick(n)}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="mt-0.5">{getNotifIcon(n.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm truncate ${!n.is_read ? 'font-semibold text-foreground' : 'text-foreground/80'}`}>{n.title}</p>
                          <Badge variant="outline" className="text-[10px] px-1.5 h-4 flex-shrink-0 capitalize">
                            {n.module}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{n.message}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] text-muted-foreground">{timeAgo(n.created_at)}</span>
                          {n.priority === 'urgent' && <Badge className="text-[9px] px-1 h-3.5 bg-red-500 text-white">URGENT</Badge>}
                          {n.priority === 'high' && <Badge className="text-[9px] px-1 h-3.5 bg-orange-500 text-white">HIGH</Badge>}
                          {targetRoute && (
                            <span className="text-[10px] text-primary flex items-center gap-0.5 ml-auto">
                              Go to {n.module} <ExternalLink className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon"
                        className="h-6 w-6 flex-shrink-0 opacity-40 hover:opacity-100 mt-0.5"
                        onClick={(e) => handleDelete(n.id, e)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-3 pl-2 pr-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback className="bg-primary text-primary-foreground">{getInitials()}</AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium">{user?.staffName || user?.email?.split("@")[0] || "User"}</p>
                <p className="text-xs text-muted-foreground">{formatRole(user?.role)}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div>
                <p className="font-medium">{user?.staffName || user?.email}</p>
                <p className="text-xs text-muted-foreground">{formatRole(user?.role)}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              <User className="w-4 h-4 mr-2" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              <Settings className="w-4 h-4 mr-2" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="w-4 h-4 mr-2" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
