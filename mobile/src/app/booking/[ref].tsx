import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReceiptButton } from "../../components/ReceiptButton";
import { Button, Card, Row, Tag, tap } from "../../components/ui";
import { getDestinations, getHotels, img } from "../../lib/data";
import { useApp, type Order, type Trip } from "../../store";
import { colors, fonts, space, themed } from "../../theme";

const MODE_NAME = { dinein: "Dine in", takeaway: "Take away", room: "Room service" } as const;

/** Full details of one booked stay, food order or table reservation (looked up by reference). */
export default function BookingDetails() {
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const { t, lang, trips, orders } = useApp();
  const insets = useSafeAreaInsets();
  const trip = trips.find((x) => x.ref === ref);
  const order = orders.find((x) => x.ref === ref);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[st.head, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={st.back} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("Back")}>
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
        <Text style={st.headTitle}>{trip ? t("Stay details") : order?.kind === "table" ? t("Reservation details") : t("Order details")}</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 40 + insets.bottom }} showsVerticalScrollIndicator={false}>
        {trip ? <StayView tr={trip} /> : order ? <OrderView o={order} /> : (
          <Text style={st.muted}>{t("We couldn’t find this booking.")}</Text>
        )}
        {trip || order ? <ReceiptButton refId={String(ref)} variant="primary" style={{ marginTop: space.md }} /> : null}
      </ScrollView>
    </View>
  );
}

function When({ at, label }: { at: number; label?: string }) {
  const { t, lang } = useApp();
  const s = new Date(at).toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" });
  return <Row label={label ?? t("Booked on")} value={s} />;
}

function Contact({ name, email, phone }: { name?: string; email?: string; phone?: string }) {
  const { t } = useApp();
  if (!name && !email && !phone) return null;
  return (
    <>
      <Text style={st.section}>{t("Contact")}</Text>
      <Card>
        {name ? <Row label={t("Name")} value={name} /> : null}
        {email ? <Row label={t("Email")} value={email} /> : null}
        <Row label={t("Phone")} value={phone || "—"} />
      </Card>
    </>
  );
}

function StayView({ tr }: { tr: Trip }) {
  const { t, lang, money2, fmtDate, plural } = useApp();
  const h = getHotels(lang).find((x) => x.id === tr.hotelId);
  const d = getDestinations(lang).find((x) => x.id === tr.dest);
  const guests = [{ name: tr.guest, email: tr.email, phone: tr.phone }, ...(tr.others ?? [])];
  return (
    <>
      <Image source={{ uri: img(tr.img, 900) }} style={st.hero} contentFit="cover" />
      <View style={{ flexDirection: "row", marginTop: space.md }}><Tag label={t("Booked")} tone="blue" /></View>
      <Text style={st.title}>{tr.name}</Text>
      {d ? <Text style={st.muted}>{d.name}, {d.prov}</Text> : null}
      <Text style={st.refLine}>{t("Reference")} <Text style={{ fontWeight: "800", color: colors.ink }}>{tr.ref}</Text></Text>

      <Text style={st.section}>{t("Your stay")}</Text>
      <Card>
        <Row label={t("Check-in")} value={`${fmtDate(tr.checkIn)} · ${t("from 3:00 PM")}`} />
        <Row label={t("Check-out")} value={`${fmtDate(tr.checkOut)} · ${t("by 11:00 AM")}`} />
        <Row label={t("Nights")} value={String(tr.nights)} />
        <Row label={t("Room")} value={`${tr.rooms} × ${t(tr.room)}`} />
        <Row label={t("Guests")} value={String(tr.guests)} />
        <When at={tr.at} />
      </Card>

      <Text style={st.section}>{t("Guests")}</Text>
      {guests.map((g, i) => (
        <Card key={i} style={{ marginBottom: space.md }}>
          <Text style={st.gTitle}>{t("Guest #{n}", { n: i + 1 })}{i === 0 ? ` · ${t("Main booker")}` : ""}</Text>
          <Row label={t("Name")} value={g.name} />
          {g.email ? <Row label={t("Email")} value={g.email} /> : null}
          {g.phone ? <Row label={t("Phone")} value={g.phone} /> : null}
        </Card>
      ))}

      {tr.notes ? (
        <>
          <Text style={st.section}>{t("Special requests")}</Text>
          <Card><Text style={st.body}>{tr.notes}</Text></Card>
        </>
      ) : null}

      <Text style={st.section}>{t("Payment")}</Text>
      <Card>
        <Row label={t("Total")} value={money2(tr.totalCad)} bold />
        <Text style={st.fine}>{tr.cancel ? t("Free cancellation up to 48 hours before check-in") : t("Non-refundable")} · {t("Demo — no payment is taken")}</Text>
      </Card>

      {h ? <Button title={t("View hotel")} variant="dark" onPress={() => { tap(); router.push({ pathname: "/hotel/[id]", params: { id: String(h.id) } }); }} style={{ marginTop: space.lg }} /> : null}
    </>
  );
}

function OrderView({ o }: { o: Order }) {
  const { t, lang, money2, fmtDate, plural } = useApp();
  const fi = lang === "fr" ? 1 : 0;
  if (o.kind === "table") {
    const list = o.guestList ?? [];
    return (
      <>
        <View style={st.emojiBox}><Text style={{ fontSize: 64 }}>🍽️</Text></View>
        <View style={{ flexDirection: "row", marginTop: space.md }}><Tag label={t("Reservation")} tone="green" /></View>
        <Text style={st.title}>{t("Table reservation")}</Text>
        <Text style={st.refLine}>{t("Reference")} <Text style={{ fontWeight: "800", color: colors.ink }}>{o.ref}</Text></Text>

        <Text style={st.section}>{t("Reservation")}</Text>
        <Card>
          {o.mealName ? <Row label={t("Meal")} value={t(o.mealName)} /> : null}
          {o.date ? <Row label={t("Date")} value={fmtDate(o.date)} /> : null}
          {o.time ? <Row label={t("Time")} value={o.time} /> : null}
          <Row label={t("Guests")} value={String(Number(o.guests) || list.length || 1)} />
          <When at={o.at} />
        </Card>

        {list.length ? (
          <>
            <Text style={st.section}>{t("Guests")}</Text>
            {list.map((g, i) => (
              <Card key={i} style={{ marginBottom: space.md }}>
                <Text style={st.gTitle}>{t("Guest #{n}", { n: i + 1 })}{i === 0 ? ` · ${t("Main booker")}` : ""}</Text>
                <Row label={t("Name")} value={g.name || "—"} />
                {g.diet ? <Row label={t("Dietary needs")} value={g.diet} /> : null}
              </Card>
            ))}
          </>
        ) : null}

        <Contact name={o.name} email={o.email} phone={o.phone} />
        {o.notes ? (<><Text style={st.section}>{t("Special requests")}</Text><Card><Text style={st.body}>{o.notes}</Text></Card></>) : null}
      </>
    );
  }
  const mode = o.mode ?? "dinein";
  const items = o.items ?? [];
  return (
    <>
      <View style={st.emojiBox}><Text style={{ fontSize: 64 }}>{mode === "room" ? "🛎️" : mode === "takeaway" ? "🥡" : "🍽️"}</Text></View>
      <View style={{ flexDirection: "row", marginTop: space.md }}><Tag label={t("Ordered")} tone="red" /></View>
      <Text style={st.title}>{t("Food order")} · {t(o.modeName ?? MODE_NAME[mode])}</Text>
      <Text style={st.refLine}>{t("Reference")} <Text style={{ fontWeight: "800", color: colors.ink }}>{o.ref}</Text></Text>

      <Text style={st.section}>{t("Items")}</Text>
      <Card>
        {items.map((x, i) => <Row key={i} label={`${x.q} × ${x.n[fi]}`} value={money2(x.q * x.p)} />)}
        {o.sub != null ? (
          <>
            <View style={st.hr} />
            <Row label={t("Subtotal")} value={money2(o.sub)} />
            {o.fee ? <Row label={t("Room-service fee")} value={money2(o.fee)} /> : null}
            {o.tax != null ? <Row label={t("GST (5%)")} value={money2(o.tax)} /> : null}
          </>
        ) : null}
        {o.total != null ? (<><View style={st.hr} /><Row label={t("Total")} value={money2(o.total)} bold /></>) : null}
      </Card>

      <Text style={st.section}>{t("Service")}</Text>
      <Card>
        <Row label={t("Service")} value={t(o.modeName ?? MODE_NAME[mode])} />
        {mode === "dinein" ? <Row label={t("Guests")} value={String(Number(o.guests) || 1)} /> : null}
        {mode === "dinein" && o.table ? <Row label={t("Table")} value={o.table} /> : null}
        {mode === "takeaway" && o.time ? <Row label={t("Pick-up time")} value={o.time} /> : null}
        {mode === "room" ? <Row label={t("Delivery")} value={`${o.hotel ?? ""} · ${t("Room")} ${o.room ?? ""}`} /> : null}
        {mode === "room" && o.time ? <Row label={t("Time")} value={o.time} /> : null}
        <When at={o.at} label={t("Ordered on")} />
      </Card>

      <Contact name={o.name} email={o.email} phone={o.phone} />
      {o.notes ? (<><Text style={st.section}>{t("Special requests")}</Text><Card><Text style={st.body}>{o.notes}</Text></Card></>) : null}
    </>
  );
}

const st = themed(() => ({
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.lg, paddingBottom: 8 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  headTitle: { fontSize: 17, fontWeight: "800", color: colors.ink },
  hero: { width: "100%", height: 200, borderRadius: 20, backgroundColor: colors.sunken },
  emojiBox: { height: 140, borderRadius: 20, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 10 },
  muted: { fontSize: 14, color: colors.muted, marginTop: 2 },
  refLine: { fontSize: 14, color: colors.muted, marginTop: 6 },
  section: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 22, marginBottom: 10 },
  gTitle: { fontSize: 13, fontWeight: "800", letterSpacing: 0.6, color: colors.red, textTransform: "uppercase", marginBottom: 10 },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink2 },
  fine: { fontSize: 12, color: colors.muted, marginTop: 8 },
  hr: { height: 1, backgroundColor: colors.line, marginVertical: 8 },
}));
