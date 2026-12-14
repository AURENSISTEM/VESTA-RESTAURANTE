import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Clipboard, ExternalLink, LockKeyhole, MessageCircle, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DemoNotice } from "@/components/vesta/demo-notice";
import { PageIntro } from "@/components/vesta/page-intro";
import { formatCOP, PAYMENT_METHODS, VESTA_CONFIG } from "@/config/vesta";
import { useCart } from "@/context/cart-context";
import {
  buildOrderMessage,
  checkoutSchema,
  EMPTY_CHECKOUT_FORM,
  getOrderTotals,
  getWhatsAppOrderUrl,
  type CheckoutForm,
} from "@/lib/orders/order";
import { vestaMeta } from "@/lib/seo";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: vestaMeta(
      "Preparar pedido · VESTA RESTAURANTE",
      "Completa los datos de entrega y prepara un resumen para consultar tu pedido VESTA por WhatsApp, sin pagos ni envíos automáticos.",
    ),
  }),
  component: CheckoutPage,
});

type FormErrors = Partial<Record<keyof CheckoutForm, string>>;

async function copyOrder(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("No fue posible copiar");
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return <p id={id} className="mt-2 text-xs font-medium text-destructive">{message}</p>;
}

function CheckoutPage() {
  const { lines, subtotal, observations } = useCart();
  const [form, setForm] = useState<CheckoutForm>(EMPTY_CHECKOUT_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [preparedMessage, setPreparedMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const totals = getOrderTotals(subtotal);
  const whatsappConfigured = Boolean(VESTA_CONFIG.whatsappNumber.trim());

  const update = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setPreparedMessage("");
    setCopied(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = checkoutSchema.safeParse(form);
    if (!result.success) {
      const nextErrors: FormErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && field in EMPTY_CHECKOUT_FORM && !nextErrors[field as keyof CheckoutForm]) {
          nextErrors[field as keyof CheckoutForm] = issue.message;
        }
      }
      setErrors(nextErrors);
      setPreparedMessage("");
      toast.error("Revisa los campos señalados");
      return;
    }
    if (lines.length === 0) return;

    const message = buildOrderMessage(
      lines.map((line) => ({
        name: line.product.name,
        variant: line.variant.name,
        quantity: line.quantity,
        unitPrice: line.variant.price,
      })),
      result.data,
      observations,
    );
    setPreparedMessage(message);
    setCopied(false);
    toast.success("Resumen preparado", { description: "Revísalo antes de copiarlo o abrir WhatsApp." });
  };

  const handleCopy = async () => {
    try {
      await copyOrder(preparedMessage);
      setCopied(true);
      toast.success("Resumen copiado", { description: "El pedido no ha sido enviado." });
    } catch {
      toast.error("No pudimos copiar automáticamente", {
        description: "Selecciona el texto del resumen y cópialo manualmente.",
      });
    }
  };

  const handleWhatsApp = () => {
    const url = getWhatsAppOrderUrl(preparedMessage);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main>
      <PageIntro
        eyebrow="Datos de entrega"
        title="Preparemos tu pedido"
        description="Validaremos la información y crearemos un resumen. Nada se enviará automáticamente y no habrá ningún cobro en esta página."
      />
      <section className="px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          {!whatsappConfigured && (
            <DemoNotice className="mb-8">
              <strong>WhatsApp de VESTA pendiente de configurar.</strong> Podrás copiar el resumen del pedido, pero el sitio no afirmará que fue enviado.
            </DemoNotice>
          )}

          {lines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-night/25 bg-card px-6 py-20 text-center">
              <ShoppingBag className="mx-auto size-10 text-terracotta" aria-hidden="true" />
              <h2 className="mt-5 font-display text-4xl font-semibold text-night">Primero elige algo delicioso</h2>
              <p className="mt-3 text-sm text-muted-foreground">Tu carrito está vacío. Vuelve al menú para crear una selección.</p>
              <Button asChild variant="terracotta" size="lg" className="mt-7"><Link to="/menu">Ir al menú</Link></Button>
            </div>
          ) : (
            <div className="grid items-start gap-10 lg:grid-cols-[1fr_23rem] lg:gap-12">
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <section aria-labelledby="delivery-data-title">
                  <h2 id="delivery-data-title" className="font-display text-3xl font-semibold text-night">¿Dónde te lo llevamos?</h2>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="checkout-name" className="text-xs font-bold uppercase tracking-[0.1em] text-night">Nombre *</label>
                      <Input
                        id="checkout-name"
                        autoComplete="name"
                        value={form.name}
                        maxLength={80}
                        onChange={(event) => update("name", event.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "name-error" : undefined}
                        className="mt-2 h-12 rounded-lg border-night/20 bg-card"
                        placeholder="Tu nombre"
                      />
                      <FieldError id="name-error" message={errors.name} />
                    </div>
                    <div>
                      <label htmlFor="checkout-phone" className="text-xs font-bold uppercase tracking-[0.1em] text-night">Teléfono *</label>
                      <Input
                        id="checkout-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={form.phone}
                        maxLength={20}
                        onChange={(event) => update("phone", event.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        className="mt-2 h-12 rounded-lg border-night/20 bg-card"
                        placeholder="Tu número de contacto"
                      />
                      <FieldError id="phone-error" message={errors.phone} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="checkout-address" className="text-xs font-bold uppercase tracking-[0.1em] text-night">Dirección *</label>
                      <Input
                        id="checkout-address"
                        autoComplete="street-address"
                        value={form.address}
                        maxLength={120}
                        onChange={(event) => update("address", event.target.value)}
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={errors.address ? "address-error" : undefined}
                        className="mt-2 h-12 rounded-lg border-night/20 bg-card"
                        placeholder="Calle, número y complemento"
                      />
                      <FieldError id="address-error" message={errors.address} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="checkout-neighborhood" className="text-xs font-bold uppercase tracking-[0.1em] text-night">Barrio o sector *</label>
                      <Input
                        id="checkout-neighborhood"
                        value={form.neighborhood}
                        maxLength={80}
                        onChange={(event) => update("neighborhood", event.target.value)}
                        aria-invalid={Boolean(errors.neighborhood)}
                        aria-describedby={errors.neighborhood ? "neighborhood-error" : undefined}
                        className="mt-2 h-12 rounded-lg border-night/20 bg-card"
                        placeholder="Barrio o sector de entrega"
                      />
                      <FieldError id="neighborhood-error" message={errors.neighborhood} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="checkout-instructions" className="text-xs font-bold uppercase tracking-[0.1em] text-night">Indicaciones</label>
                      <Textarea
                        id="checkout-instructions"
                        value={form.instructions}
                        maxLength={300}
                        onChange={(event) => update("instructions", event.target.value)}
                        className="mt-2 min-h-24 rounded-lg border-night/20 bg-card text-sm"
                        placeholder="Portería, piso, punto de referencia u otra indicación"
                      />
                      <FieldError id="instructions-error" message={errors.instructions} />
                    </div>
                  </div>
                </section>

                <section aria-labelledby="payment-title">
                  <h2 id="payment-title" className="font-display text-3xl font-semibold text-night">Método de pago preferido</h2>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">Es una preferencia para la consulta, no un pago en línea.</p>
                  <fieldset className="mt-5 grid gap-3 sm:grid-cols-3">
                    <legend className="sr-only">Selecciona un método de pago</legend>
                    {PAYMENT_METHODS.map((method) => (
                      <label key={method.value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-night/15 bg-card px-4 py-4 text-sm font-semibold text-night transition has-checked:border-botanical has-checked:bg-botanical/10">
                        <input
                          type="radio"
                          name="payment"
                          value={method.value}
                          checked={form.payment === method.value}
                          onChange={() => update("payment", method.value)}
                          className="size-4 accent-botanical"
                        />
                        {method.label}
                      </label>
                    ))}
                  </fieldset>
                </section>

                <section aria-labelledby="notes-title">
                  <h2 id="notes-title" className="font-display text-3xl font-semibold text-night">Notas para VESTA</h2>
                  <label htmlFor="checkout-notes" className="sr-only">Notas adicionales</label>
                  <Textarea
                    id="checkout-notes"
                    value={form.notes}
                    maxLength={300}
                    onChange={(event) => update("notes", event.target.value)}
                    className="mt-4 min-h-28 rounded-lg border-night/20 bg-card text-sm"
                    placeholder="Notas adicionales sobre la entrega o el pago. No ingreses datos bancarios."
                  />
                  <FieldError id="notes-error" message={errors.notes} />
                </section>

                <div className="flex items-start gap-3 rounded-lg bg-botanical/10 p-4 text-xs leading-5 text-night">
                  <LockKeyhole className="mt-0.5 size-4 shrink-0 text-botanical" aria-hidden="true" />
                  <p>Estos datos solo se usan en tu navegador para formar el resumen. No se almacenan en un servidor ni se envían sin tu acción.</p>
                </div>

                <Button type="submit" variant="terracotta" size="lg" className="w-full sm:w-auto">
                  <Check aria-hidden="true" /> {preparedMessage ? "Actualizar resumen" : "Revisar pedido"}
                </Button>
              </form>

              <aside className="rounded-xl bg-night p-6 text-ivory shadow-lift lg:sticky lg:top-32" aria-labelledby="checkout-summary-title">
                <h2 id="checkout-summary-title" className="font-display text-3xl font-semibold">Tu selección</h2>
                <ul className="mt-5 space-y-4 border-b border-ivory/15 pb-5">
                  {lines.map((line) => (
                    <li key={`${line.product.id}-${line.variant.id}`} className="flex justify-between gap-4 text-xs leading-5">
                      <span className="text-ivory/70">{line.quantity} × {line.product.name}<span className="block text-ivory/45">{line.variant.name}</span></span>
                      <span className="shrink-0 font-semibold">{formatCOP(line.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-ivory/60">Subtotal</dt><dd className="font-bold">{formatCOP(subtotal)}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-ivory/60">Domicilio</dt><dd className="text-xs font-semibold text-champagne">{totals.deliveryFee === null ? "Por confirmar" : formatCOP(totals.deliveryFee)}</dd></div>
                  <div className="flex items-end justify-between gap-4 border-t border-ivory/15 pt-4"><dt>Total</dt><dd className="text-right font-display text-2xl font-semibold text-champagne">{totals.total === null ? "Por confirmar" : formatCOP(totals.total)}</dd></div>
                </dl>
                <p className="mt-4 text-[0.65rem] leading-5 text-ivory/50">VESTA debe confirmar disponibilidad, precios, cobertura, tarifa y tiempo de entrega.</p>
                <Button asChild variant="outline-light" size="sm" className="mt-5 w-full"><Link to="/carrito">Editar carrito</Link></Button>
              </aside>
            </div>
          )}

          {preparedMessage && lines.length > 0 && (
            <section className="mt-10 rounded-2xl border border-botanical/30 bg-card p-5 shadow-soft sm:p-8" aria-labelledby="prepared-order-title">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-botanical">Listo para revisar</p>
                  <h2 id="prepared-order-title" className="mt-2 font-display text-4xl font-semibold text-night">Resumen de tu pedido</h2>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">Aún no ha sido enviado. Comprueba los datos antes de compartirlo.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                    {copied ? "Copiado" : "Copiar resumen"}
                  </Button>
                  {whatsappConfigured && (
                    <Button type="button" variant="secondary" size="sm" onClick={handleWhatsApp}>
                      <ExternalLink aria-hidden="true" /> Abrir WhatsApp
                    </Button>
                  )}
                </div>
              </div>
              <pre className="mt-6 max-h-[32rem] overflow-auto whitespace-pre-wrap rounded-lg border border-night/10 bg-ivory p-4 font-sans text-xs leading-6 text-charcoal sm:p-6 sm:text-sm">{preparedMessage}</pre>
              {!whatsappConfigured && (
                <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                  <MessageCircle className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden="true" />
                  WhatsApp de VESTA pendiente de configurar. Copia el resumen y compártelo cuando el canal oficial esté disponible.
                </p>
              )}
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
