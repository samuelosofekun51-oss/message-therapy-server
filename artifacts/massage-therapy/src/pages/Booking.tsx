import { useState } from "react";
import { CheckCircle, Calendar, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { useListServices, useCreateBooking } from "@workspace/api-client-react";

const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];

export default function Booking() {
  const { data: services } = useListServices();
  const createBooking = useCreateBooking();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    serviceId: "",
    appointmentDate: "",
    appointmentTime: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.customerName.trim()) e.customerName = "Name is required";
    if (!form.customerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) e.customerEmail = "Valid email is required";
    if (!form.customerPhone.trim()) e.customerPhone = "Phone number is required";
    if (!form.serviceId) e.serviceId = "Please select a service";
    if (!form.appointmentDate) e.appointmentDate = "Please select a date";
    if (!form.appointmentTime) e.appointmentTime = "Please select a time";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    createBooking.mutate(
      {
        data: {
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          serviceId: Number(form.serviceId),
          appointmentDate: form.appointmentDate,
          appointmentTime: form.appointmentTime,
          notes: form.notes || null,
        },
      },
      {
        onSuccess: () => {
          setSubmitted(true);
        },
        onError: () => {
          toast({ title: "Something went wrong", description: "Please try again or call us directly.", variant: "destructive" });
        },
      }
    );
  };

  const today = new Date().toISOString().split("T")[0];

  if (submitted) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center px-6" data-testid="booking-success">
          <div className="text-center max-w-md">
            <CheckCircle className="w-16 h-16 text-primary mx-auto mb-6" />
            <h1 className="text-4xl mb-4">Booking Received</h1>
            <p className="text-muted-foreground leading-relaxed mb-2">
              Thank you, {form.customerName}. Your appointment request has been submitted.
            </p>
            <p className="text-muted-foreground text-sm">
              We'll confirm your session at <strong>{form.appointmentDate}</strong> at <strong>{form.appointmentTime}</strong> via email within 24 hours.
            </p>
            <Button className="mt-8 text-xs tracking-widest uppercase" onClick={() => window.location.href = "/"} data-testid="button-back-home">
              Return Home
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pt-24">
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-4xl mx-auto" data-testid="booking-section">
          <div className="text-center mb-16">
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Reserve Your Visit</span>
            <h1 className="text-5xl mt-4 mb-4">Book an Appointment</h1>
            <p className="text-muted-foreground">Complete the form below and we'll confirm your session within 24 hours.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8" data-testid="booking-form">
            {/* Personal Details */}
            <div className="border border-border p-8">
              <div className="flex items-center gap-3 mb-6">
                <User className="w-4 h-4 text-primary" />
                <h3 className="font-sans text-sm tracking-widest uppercase text-muted-foreground">Your Details</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="customerName" className="text-xs tracking-widest uppercase text-muted-foreground">Full Name *</Label>
                  <Input
                    id="customerName"
                    value={form.customerName}
                    onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))}
                    className="mt-2"
                    placeholder="Your full name"
                    data-testid="input-name"
                  />
                  {errors.customerName && <p className="text-destructive text-xs mt-1">{errors.customerName}</p>}
                </div>
                <div>
                  <Label htmlFor="customerEmail" className="text-xs tracking-widest uppercase text-muted-foreground">Email Address *</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={form.customerEmail}
                    onChange={e => setForm(f => ({ ...f, customerEmail: e.target.value }))}
                    className="mt-2"
                    placeholder="your@email.com"
                    data-testid="input-email"
                  />
                  {errors.customerEmail && <p className="text-destructive text-xs mt-1">{errors.customerEmail}</p>}
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="customerPhone" className="text-xs tracking-widest uppercase text-muted-foreground">Phone Number *</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={e => setForm(f => ({ ...f, customerPhone: e.target.value }))}
                    className="mt-2"
                    placeholder="(555) 000-0000"
                    data-testid="input-phone"
                  />
                  {errors.customerPhone && <p className="text-destructive text-xs mt-1">{errors.customerPhone}</p>}
                </div>
              </div>
            </div>

            {/* Service Selection */}
            <div className="border border-border p-8">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="w-4 h-4 text-primary" />
                <h3 className="font-sans text-sm tracking-widest uppercase text-muted-foreground">Appointment Details</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Label className="text-xs tracking-widest uppercase text-muted-foreground">Select Service *</Label>
                  <Select value={form.serviceId} onValueChange={v => setForm(f => ({ ...f, serviceId: v }))}>
                    <SelectTrigger className="mt-2" data-testid="select-service">
                      <SelectValue placeholder="Choose your treatment" />
                    </SelectTrigger>
                    <SelectContent>
                      {(Array.isArray(services) ? services : []).filter(s => s.isActive).map(s => (
                        <SelectItem key={s.id} value={String(s.id)} data-testid={`option-service-${s.id}`}>
                          {s.name} — {s.duration} min / ${Number(s.price).toFixed(0)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.serviceId && <p className="text-destructive text-xs mt-1">{errors.serviceId}</p>}
                </div>
                <div>
                  <Label htmlFor="appointmentDate" className="text-xs tracking-widest uppercase text-muted-foreground">Preferred Date *</Label>
                  <Input
                    id="appointmentDate"
                    type="date"
                    min={today}
                    value={form.appointmentDate}
                    onChange={e => setForm(f => ({ ...f, appointmentDate: e.target.value }))}
                    className="mt-2"
                    data-testid="input-date"
                  />
                  {errors.appointmentDate && <p className="text-destructive text-xs mt-1">{errors.appointmentDate}</p>}
                </div>
                <div>
                  <Label className="text-xs tracking-widest uppercase text-muted-foreground">Preferred Time *</Label>
                  <Select value={form.appointmentTime} onValueChange={v => setForm(f => ({ ...f, appointmentTime: v }))}>
                    <SelectTrigger className="mt-2" data-testid="select-time">
                      <SelectValue placeholder="Select a time" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map(t => (
                        <SelectItem key={t} value={t} data-testid={`option-time-${t.replace(/\s/g, "-")}`}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.appointmentTime && <p className="text-destructive text-xs mt-1">{errors.appointmentTime}</p>}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="border border-border p-8">
              <div className="flex items-center gap-3 mb-6">
                <Clock className="w-4 h-4 text-primary" />
                <h3 className="font-sans text-sm tracking-widest uppercase text-muted-foreground">Additional Notes</h3>
              </div>
              <Textarea
                placeholder="Please share any health concerns, areas of focus, or special requests..."
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                rows={4}
                data-testid="textarea-notes"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full text-xs tracking-widest uppercase h-12"
              disabled={createBooking.isPending}
              data-testid="button-submit-booking"
            >
              {createBooking.isPending ? "Submitting..." : "Request Appointment"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              We'll confirm your appointment by email within 24 hours. For immediate assistance, call{" "}
              <a href="tel:7865041190" className="text-primary hover:underline">(786) 504-1190</a>.
            </p>
          </form>
        </section>
      </div>
    </Layout>
  );
}
