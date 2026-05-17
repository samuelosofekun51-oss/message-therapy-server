import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Leaf, LayoutDashboard, Calendar, MessageSquare, Star, LogOut, Users, CheckCircle, Clock, Trash2, Check, X, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  useGetDashboardStats,
  useListBookings,
  useUpdateBookingStatus,
  useListTestimonials,
  useUpdateTestimonial,
  useDeleteTestimonial,
  useListContactMessages,
  useMarkContactMessageRead,
  getListBookingsQueryKey,
  getListTestimonialsQueryKey,
  getListContactMessagesQueryKey,
  getGetDashboardStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

type Tab = "overview" | "bookings" | "testimonials" | "messages";

function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <div className="bg-card border border-card-border p-6" data-testid={`stat-card-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="mb-4">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="text-3xl font-serif font-light mb-1">{value}</div>
      <div className="text-xs tracking-widest uppercase text-muted-foreground">{label}</div>
    </div>
  );
}

const bookingStatusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
};

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation("/admin/login");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: bookings, isLoading: bookingsLoading } = useListBookings();
  const { data: testimonials, isLoading: testimonialsLoading } = useListTestimonials({ all: true });
  const { data: messages, isLoading: messagesLoading } = useListContactMessages();

  const updateBooking = useUpdateBookingStatus();
  const updateTestimonial = useUpdateTestimonial();
  const deleteTestimonial = useDeleteTestimonial();
  const markRead = useMarkContactMessageRead();

  const handleLogout = async () => {
    await logout();
    setLocation("/admin/login");
  };

  const handleBookingStatus = (id: number, status: string) => {
    updateBooking.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          toast({ title: "Booking updated" });
        },
      }
    );
  };

  const handleApproveTestimonial = (id: number, approve: boolean) => {
    updateTestimonial.mutate(
      { id, data: { isApproved: approve } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
          toast({ title: approve ? "Testimonial approved" : "Testimonial hidden" });
        },
      }
    );
  };

  const handleDeleteTestimonial = (id: number) => {
    deleteTestimonial.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
          toast({ title: "Testimonial deleted" });
        },
      }
    );
  };

  const handleMarkRead = (id: number) => {
    markRead.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactMessagesQueryKey() });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "testimonials", label: "Testimonials", icon: Star },
    { id: "messages", label: "Messages", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-muted/20 flex" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside className="w-56 bg-card border-r border-border flex flex-col shrink-0" data-testid="admin-sidebar">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-primary" />
            <span className="font-serif text-lg font-medium">Serenity</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 tracking-widest uppercase">Admin</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors text-left ${
                activeTab === tab.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground mb-3 px-3">
            Signed in as <span className="font-medium">{user?.username}</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-destructive transition-colors"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-card border-b border-border px-8 py-4 flex items-center justify-between" data-testid="admin-header">
          <div>
            <h1 className="font-serif text-xl">{tabs.find(t => t.id === activeTab)?.label}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <a href="/" target="_blank" className="text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors" data-testid="link-view-site">
            <Eye className="w-4 h-4" />
            View Site
          </a>
        </header>

        <main className="flex-1 p-8 overflow-auto" data-testid="admin-main">
          {/* Overview */}
          {activeTab === "overview" && (
            <div data-testid="tab-panel-overview">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statsLoading ? (
                  Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)
                ) : (
                  <>
                    <StatCard label="Total Bookings" value={stats?.totalBookings ?? 0} icon={Calendar} />
                    <StatCard label="Pending" value={stats?.pendingBookings ?? 0} icon={Clock} />
                    <StatCard label="Approved" value={stats?.approvedBookings ?? 0} icon={CheckCircle} />
                    <StatCard label="Unread Messages" value={stats?.unreadMessages ?? 0} icon={MessageSquare} />
                  </>
                )}
              </div>

              <div className="bg-card border border-card-border" data-testid="recent-bookings">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-sans text-sm font-medium">Recent Bookings</h3>
                  <button onClick={() => setActiveTab("bookings")} className="text-xs text-primary hover:underline">View all</button>
                </div>
                <div className="divide-y divide-border">
                  {bookings?.slice(0, 5).map(b => (
                    <div key={b.id} className="px-6 py-4 flex items-center justify-between" data-testid={`recent-booking-${b.id}`}>
                      <div>
                        <p className="font-sans text-sm font-medium">{b.customerName}</p>
                        <p className="text-xs text-muted-foreground">{b.appointmentDate} at {b.appointmentTime}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${bookingStatusColors[b.status] || "bg-muted"}`}>
                        {b.status}
                      </span>
                    </div>
                  ))}
                  {!bookings?.length && (
                    <div className="px-6 py-8 text-center text-sm text-muted-foreground">No bookings yet</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bookings */}
          {activeTab === "bookings" && (
            <div data-testid="tab-panel-bookings">
              <div className="bg-card border border-card-border">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="font-sans text-sm font-medium">All Bookings</h3>
                </div>
                {bookingsLoading ? (
                  <div className="p-6 space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
                ) : (
                  <div className="divide-y divide-border">
                    {bookings?.map(b => (
                      <div key={b.id} className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4" data-testid={`booking-row-${b.id}`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-sans text-sm font-medium">{b.customerName}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${bookingStatusColors[b.status] || "bg-muted"}`}>
                              {b.status}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{b.customerEmail} · {b.customerPhone}</p>
                          <p className="text-xs text-muted-foreground">
                            {b.appointmentDate} at {b.appointmentTime}
                            {b.serviceName && ` · ${b.serviceName}`}
                          </p>
                          {b.notes && <p className="text-xs text-muted-foreground italic">"{b.notes}"</p>}
                        </div>
                        {b.status === "pending" && (
                          <div className="flex gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleBookingStatus(b.id, "confirmed")}
                              className="text-xs text-green-700 border-green-300 hover:bg-green-50"
                              data-testid={`button-confirm-${b.id}`}
                            >
                              <Check className="w-3 h-3 mr-1" /> Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleBookingStatus(b.id, "cancelled")}
                              className="text-xs text-red-700 border-red-300 hover:bg-red-50"
                              data-testid={`button-cancel-${b.id}`}
                            >
                              <X className="w-3 h-3 mr-1" /> Cancel
                            </Button>
                          </div>
                        )}
                        {b.status === "confirmed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBookingStatus(b.id, "completed")}
                            className="text-xs shrink-0"
                            data-testid={`button-complete-${b.id}`}
                          >
                            <CheckCircle className="w-3 h-3 mr-1" /> Mark Complete
                          </Button>
                        )}
                      </div>
                    ))}
                    {!bookings?.length && (
                      <div className="px-6 py-12 text-center text-sm text-muted-foreground">No bookings found</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Testimonials */}
          {activeTab === "testimonials" && (
            <div data-testid="tab-panel-testimonials">
              <div className="bg-card border border-card-border">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="font-sans text-sm font-medium">All Testimonials</h3>
                </div>
                {testimonialsLoading ? (
                  <div className="p-6 space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
                ) : (
                  <div className="divide-y divide-border">
                    {(Array.isArray(testimonials) ? testimonials : []).map(t => (
                      <div key={t.id} className="px-6 py-5 flex flex-col md:flex-row gap-4" data-testid={`testimonial-row-${t.id}`}>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-sans text-sm font-medium">{t.customerName}</p>
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < t.rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />
                              ))}
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${t.isApproved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                              {t.isApproved ? "Approved" : "Pending"}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground italic">"{t.comment}"</p>
                          <p className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-2 shrink-0 flex-wrap items-start">
                          {!t.isApproved && (
                            <Button size="sm" variant="outline" onClick={() => handleApproveTestimonial(t.id, true)} className="text-xs text-green-700 border-green-300 hover:bg-green-50" data-testid={`button-approve-${t.id}`}>
                              <Check className="w-3 h-3 mr-1" /> Approve
                            </Button>
                          )}
                          {t.isApproved && (
                            <Button size="sm" variant="outline" onClick={() => handleApproveTestimonial(t.id, false)} className="text-xs text-yellow-700 border-yellow-300 hover:bg-yellow-50" data-testid={`button-hide-${t.id}`}>
                              <X className="w-3 h-3 mr-1" /> Hide
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => handleDeleteTestimonial(t.id)} className="text-xs text-destructive border-destructive/30 hover:bg-destructive/5" data-testid={`button-delete-testimonial-${t.id}`}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {!testimonials?.length && (
                      <div className="px-6 py-12 text-center text-sm text-muted-foreground">No testimonials yet</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Messages */}
          {activeTab === "messages" && (
            <div data-testid="tab-panel-messages">
              <div className="bg-card border border-card-border">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="font-sans text-sm font-medium">Contact Messages</h3>
                </div>
                {messagesLoading ? (
                  <div className="p-6 space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
                ) : (
                  <div className="divide-y divide-border">
                    {messages?.map(m => (
                      <div
                        key={m.id}
                        className={`px-6 py-5 flex flex-col md:flex-row gap-4 ${!m.isRead ? "bg-primary/5" : ""}`}
                        data-testid={`message-row-${m.id}`}
                      >
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-sans text-sm font-medium">{m.name}</p>
                            {!m.isRead && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground">{m.email}</p>
                          <p className="text-sm font-medium mt-1">{m.subject}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{m.message}</p>
                          <p className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleDateString()}</p>
                        </div>
                        {!m.isRead && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMarkRead(m.id)}
                            className="text-xs shrink-0 self-start"
                            data-testid={`button-mark-read-${m.id}`}
                          >
                            <Eye className="w-3 h-3 mr-1" /> Mark Read
                          </Button>
                        )}
                      </div>
                    ))}
                    {!messages?.length && (
                      <div className="px-6 py-12 text-center text-sm text-muted-foreground">No messages yet</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
