import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { formatEuro } from "@/lib/pricing";
import {
  getTrafficDashboardCards,
  getTrafficSummary,
} from "@/lib/site-traffic";
export const dynamic = "force-dynamic";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const today = startOfToday();

  const [
    todayPaidOrders,
    pendingOrders,
    todayReservations,
    activeProducts,
    customers,
    recentOrders,
    traffic,
    visitCards,
  ] = await Promise.all([
    prisma.order.findMany({
      where: {
        deletedStatus: 0,
        paymentStatus: "PAID",
        createdAt: { gte: today },
      },
      select: { totalCents: true },
    }),
    prisma.order.count({
      where: {
        deletedStatus: 0,
        paymentStatus: "PAID",
        status: { in: ["PAID", "CONFIRMED", "PREPARING", "READY"] },
      },
    }),
    prisma.reservation.count({
      where: { date: today, deletedStatus: 0 },
    }),
    prisma.product.count({
      where: { isAvailable: true, deletedStatus: 0 },
    }),
    prisma.user.count({
      where: { role: "CUSTOMER", deletedStatus: 0 },
    }),
    prisma.order.findMany({
      where: { deletedStatus: 0 },
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { items: true },
    }),
    getTrafficSummary(7),
    getTrafficDashboardCards(),
  ]);

  const revenue = todayPaidOrders.reduce((s, o) => s + o.totalCents, 0);
  const ordersToday = todayPaidOrders.length;

  const cards = [
    { label: "CA du jour", value: formatEuro(revenue) },
    { label: "Commandes du jour", value: String(ordersToday) },
    { label: "En cours", value: String(pendingOrders) },
    { label: "Réservations du jour", value: String(todayReservations) },
    { label: "Produits actifs", value: String(activeProducts) },
    { label: "Clients", value: String(customers) },
  ];

  const trafficCards = [
    { label: "Aujourd’hui", ...visitCards.today },
    { label: "7 derniers jours", ...visitCards.last7Days },
    { label: "30 derniers jours", ...visitCards.lastMonth },
    { label: "All time", ...visitCards.allTime },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.65rem] uppercase tracking-[0.2em] text-[#c4a35a]">
            Vue d&apos;ensemble
          </p>
          <h1 className="admin-page-title mt-1 hidden lg:block">Dashboard</h1>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Link href="/admin/products/new" className="btn-gold flex-1 px-3 py-2.5 text-center text-[0.65rem] sm:flex-none">
            Ajouter un produit
          </Link>
          <Link
            href="/admin/orders"
            className="btn-ghost flex-1 px-3 py-2.5 text-center text-[0.65rem] sm:flex-none"
          >
            Commandes
          </Link>
          <Link
            href="/admin/categories"
            className="btn-ghost hidden px-3 py-2.5 text-[0.65rem] sm:inline-flex"
          >
            Catégories
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="border border-[#c4a35a]/25 bg-[#12100e] p-3 sm:p-4"
          >
            <p className="text-[0.58rem] uppercase tracking-[0.12em] text-[#a89f8e] sm:text-[0.65rem] sm:tracking-[0.14em]">
              {card.label}
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl text-[#e0c878] sm:mt-2 sm:text-2xl">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[#f0e6c8]">
            Commandes récentes
          </h2>
          <Link href="/admin/orders" className="text-xs text-[#c4a35a]">
            Tout voir
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="border border-[#c4a35a]/20 p-6 text-sm text-[#a89f8e]">
            Aucune commande pour le moment.
          </p>
        ) : (
          <>
            <div className="space-y-2.5 lg:hidden">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="admin-mobile-card block"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[#e0c878]">#{o.orderNumber}</span>
                      <span className="shrink-0 tabular-nums text-[#e0c878]">
                        {formatEuro(o.totalCents)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm text-[#c4bbaa]">
                      {o.customerFirstName} {o.customerLastName} · {o.type}
                    </p>
                    <p className="mt-1 text-xs text-[#a89f8e]">
                      {o.paymentStatus} · {o.status} ·{" "}
                      {o.createdAt.toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="hidden overflow-x-auto border border-[#c4a35a]/20 lg:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#12100e] text-[0.65rem] uppercase tracking-[0.12em] text-[#a89f8e]">
                  <tr>
                    <th className="px-3 py-3">Commande</th>
                    <th className="px-3 py-3">Client</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Articles</th>
                    <th className="px-3 py-3">Total</th>
                    <th className="px-3 py-3">Paiement</th>
                    <th className="px-3 py-3">Statut</th>
                    <th className="px-3 py-3">Heure</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr
                      key={o.id}
                      className="border-t border-[#c4a35a]/15 hover:bg-white/[0.02]"
                    >
                      <td className="px-3 py-3">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="text-[#e0c878]"
                        >
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        {o.customerFirstName} {o.customerLastName}
                      </td>
                      <td className="px-3 py-3 text-[#c4bbaa]">{o.type}</td>
                      <td className="px-3 py-3">{o.items.length}</td>
                      <td className="px-3 py-3 text-[#e0c878]">
                        {formatEuro(o.totalCents)}
                      </td>
                      <td className="px-3 py-3">{o.paymentStatus}</td>
                      <td className="px-3 py-3">{o.status}</td>
                      <td className="px-3 py-3 text-[#a89f8e]">
                        {o.createdAt.toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[#f0e6c8]">
            Trafic site
          </h2>
          <Link href="/admin/analytics" className="text-xs text-[#c4a35a]">
            Analytics →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          {trafficCards.map((card) => (
            <div
              key={card.label}
              className="border border-[#c4a35a]/25 bg-[#12100e] p-3 sm:p-4"
            >
              <p className="text-[0.58rem] uppercase tracking-[0.12em] text-[#a89f8e] sm:text-[0.65rem]">
                {card.label}
              </p>
              <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl text-[#e0c878] sm:mt-2 sm:text-2xl">
                {card.uniqueVisitors}
                <span className="ml-1 text-sm font-normal text-[#a89f8e] sm:text-base">
                  uniques
                </span>
              </p>
              <p className="mt-1 text-xs text-[#c4bbaa] sm:text-sm">
                {card.pageViews} visites
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 overflow-x-auto border border-[#c4a35a]/20 bg-[#12100e] p-4">
          <p className="mb-2 text-[0.65rem] uppercase tracking-[0.14em] text-[#a89f8e]">
            Détail — 7 derniers jours
          </p>
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-[0.65rem] uppercase tracking-[0.12em] text-[#a89f8e]">
              <tr>
                <th className="px-2 py-2">Date</th>
                <th className="px-2 py-2">Uniques</th>
                <th className="px-2 py-2">Visites</th>
              </tr>
            </thead>
            <tbody>
              {[...traffic.series].reverse().map((row) => (
                <tr key={row.date} className="border-t border-[#c4a35a]/15">
                  <td className="px-2 py-2 text-[#c4bbaa]">
                    {new Date(`${row.date}T12:00:00`).toLocaleDateString(
                      "fr-FR",
                      {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                      },
                    )}
                  </td>
                  <td className="px-2 py-2 text-[#e0c878]">
                    {row.uniqueVisitors}
                  </td>
                  <td className="px-2 py-2">{row.pageViews}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
