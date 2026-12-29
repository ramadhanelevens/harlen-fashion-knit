"use client";

import { FormEvent, useState } from "react";
import { MapPin, Pencil, Plus, Star, Trash2, User } from "lucide-react";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
};

type AddressItem = {
  id: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
};

const PROVINCE_OPTIONS = [
  "DKI Jakarta",
  "Jawa Barat",
  "Banten",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Sumatera Utara",
  "Bali",
  "Sulawesi Selatan",
];

const EMPTY_FORM = {
  recipientName: "",
  phone: "",
  province: "Jawa Barat",
  city: "",
  district: "",
  postalCode: "",
  fullAddress: "",
  isDefault: false,
};

export function AccountClient({
  initialUser,
  initialAddresses,
}: {
  initialUser: UserProfile;
  initialAddresses: AddressItem[];
}) {
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<AddressItem[]>(initialAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [addrError, setAddrError] = useState<string | null>(null);
  const [savingAddr, setSavingAddr] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    const data = await res.json();
    setSavingProfile(false);
    setProfileMsg(
      res.ok ? "Profil berhasil diperbarui." : data.error ?? "Gagal menyimpan profil."
    );
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setAddrError(null);
    setFormOpen(true);
  };

  const openEditForm = (addr: AddressItem) => {
    setEditingId(addr.id);
    setForm({
      recipientName: addr.recipientName,
      phone: addr.phone,
      province: addr.province,
      city: addr.city,
      district: addr.district,
      postalCode: addr.postalCode,
      fullAddress: addr.fullAddress,
      isDefault: addr.isDefault,
    });
    setAddrError(null);
    setFormOpen(true);
  };

  const reloadAddresses = async () => {
    const res = await fetch("/api/addresses", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses ?? []);
    }
  };

  const handleSaveAddress = async (e: FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    setSavingAddr(true);

    const url = editingId ? `/api/addresses/${editingId}` : "/api/addresses";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSavingAddr(false);

    if (!res.ok) {
      setAddrError(data.error ?? "Gagal menyimpan alamat.");
      return;
    }

    await reloadAddresses();
    setFormOpen(false);
  };

  const handleSetDefault = async (id: string) => {
    const res = await fetch(`/api/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    if (res.ok) await reloadAddresses();
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (res.ok) await reloadAddresses();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
        Pengaturan Akun
      </p>
      <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
        Profil &amp; Buku Alamat
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profil Dasar */}
        <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[var(--brand-rose)]" />
            <h2 className="font-editorial text-xl font-semibold">
              Informasi Profil
            </h2>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-espresso)]">
                Email
              </label>
              <input
                type="email"
                disabled
                value={initialUser.email}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]/70 px-4 py-2.5 text-sm text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-espresso)]">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-4 py-2.5 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-espresso)]">
                Nomor WhatsApp / HP
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-4 py-2.5 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
              />
            </div>

            {profileMsg && (
              <p className="text-xs font-medium text-[var(--brand-rose)]">
                {profileMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-full bg-[var(--brand-rose)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)] disabled:opacity-60"
            >
              {savingProfile ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </form>
        </section>

        {/* Buku Alamat */}
        <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[var(--brand-rose)]" />
              <h2 className="font-editorial text-xl font-semibold">
                Buku Alamat ({addresses.length})
              </h2>
            </div>

            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-rose)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
            >
              <Plus className="h-4 w-4" />
              Tambah Alamat
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleSaveAddress}
              className="mt-5 space-y-3 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-4"
            >
              <h3 className="text-sm font-semibold text-[var(--text-espresso)]">
                {editingId ? "Edit Alamat" : "Alamat Pengiriman Baru"}
              </h3>

              {addrError && (
                <div className="rounded-xl bg-[var(--status-danger-bg)] px-3 py-2 text-xs text-[var(--status-danger-text)]">
                  {addrError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Nama Penerima"
                  value={form.recipientName}
                  onChange={(e) =>
                    setForm({ ...form, recipientName: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Nomor HP Penerima"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
                />
                <select
                  value={form.province}
                  onChange={(e) =>
                    setForm({ ...form, province: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
                >
                  {PROVINCE_OPTIONS.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Kota / Kabupaten"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Kecamatan"
                  value={form.district}
                  onChange={(e) =>
                    setForm({ ...form, district: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Kode Pos (5 digit)"
                  value={form.postalCode}
                  onChange={(e) =>
                    setForm({ ...form, postalCode: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
                />
              </div>

              <textarea
                required
                rows={2}
                placeholder="Alamat lengkap (nama jalan, nomor rumah, patokan)"
                value={form.fullAddress}
                onChange={(e) =>
                  setForm({ ...form, fullAddress: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />

              <label className="flex items-center gap-2 text-xs text-[var(--text-espresso)]">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) =>
                    setForm({ ...form, isDefault: e.target.checked })
                  }
                />
                Jadikan alamat utama
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-1.5 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="rounded-full bg-[var(--brand-rose)] px-5 py-1.5 text-xs font-semibold text-white"
                >
                  {savingAddr ? "Menyimpan..." : "Simpan Alamat"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 space-y-3">
            {addresses.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Belum ada alamat tersimpan. Tambahkan alamat untuk mempermudah
                checkout.
              </p>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`rounded-2xl border p-4 ${
                    addr.isDefault
                      ? "border-[var(--brand-rose)] bg-[var(--bg-blush)]/40"
                      : "border-[var(--border-oatmeal)] bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-espresso)]">
                          {addr.recipientName}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded-full bg-[var(--surface-ballet)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-espresso)]">
                            Alamat Utama
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {addr.phone}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-espresso)]">
                        {addr.fullAddress}, Kec. {addr.district}, {addr.city},{" "}
                        {addr.province} {addr.postalCode}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(addr.id)}
                          title="Jadikan alamat utama"
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-oatmeal)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--bg-blush)]"
                        >
                          <Star className="h-3 w-3 text-[var(--brand-rose)]" />
                          Utama
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditForm(addr)}
                        aria-label="Edit alamat"
                        className="rounded-full p-1.5 hover:bg-[var(--bg-blush)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        aria-label="Hapus alamat"
                        className="rounded-full p-1.5 text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
