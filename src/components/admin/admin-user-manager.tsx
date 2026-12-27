"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  createAdminUser, 
  updateAdminUser, 
  deleteAdminUser, 
  toggleAdminUserStatus 
} from "@/lib/actions/admin/admin-users";
import { 
  PERMISSION_GROUPS, 
  ALL_PERMISSIONS, 
  ROLE_PRESETS 
} from "@/lib/constants/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ShieldCheck,
  Plus,
  PencilSimple,
  Trash,
  MagnifyingGlass,
  CheckCircle,
  Key,
  UserCheck,
  UserGear,
  Check,
  Crown,
  Users,
  LockKey
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AdminUserItem {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: "ADMIN" | "STAFF" | "CUSTOMER";
  permissions: string[];
  isSuperAdmin: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function AdminUserManager({ 
  initialUsers = [],
  currentUserId
}: { 
  initialUsers: AdminUserItem[];
  currentUserId?: string;
}) {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ADMIN" | "STAFF">("ALL");

  // Yeni Yönetici Ekleme State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState<"ADMIN" | "STAFF">("STAFF");
  const [newIsSuperAdmin, setNewIsSuperAdmin] = useState(false);
  const [newPermissions, setNewPermissions] = useState<string[]>([]);

  // Düzenleme State
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRole, setEditRole] = useState<"ADMIN" | "STAFF">("STAFF");
  const [editIsSuperAdmin, setEditIsSuperAdmin] = useState(false);
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [editIsActive, setEditIsActive] = useState(true);

  // Filtreleme
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone || "").includes(search);

    if (statusFilter === "ADMIN") return matchesSearch && (u.role === "ADMIN" || u.isSuperAdmin);
    if (statusFilter === "STAFF") return matchesSearch && u.role === "STAFF" && !u.isSuperAdmin;
    return matchesSearch;
  });

  // Hızlı Rol Şablonu Uygula (Yeni Yönetici İçin)
  const applyPresetForNew = (preset: typeof ROLE_PRESETS[0]) => {
    setNewRole(preset.role);
    setNewIsSuperAdmin(preset.isSuperAdmin);
    setNewPermissions(preset.permissions);
  };

  // Hızlı Rol Şablonu Uygula (Düzenleme İçin)
  const applyPresetForEdit = (preset: typeof ROLE_PRESETS[0]) => {
    setEditRole(preset.role);
    setEditIsSuperAdmin(preset.isSuperAdmin);
    setEditPermissions(preset.permissions);
  };

  // Yeni Yetki Seç / Kaldır
  const toggleNewPermission = (key: string) => {
    setNewPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  // Düzenleme Yetki Seç / Kaldır
  const toggleEditPermission = (key: string) => {
    setEditPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  // Grup Bazlı Tümünü Seç / Kaldır
  const toggleGroupPermissionsForNew = (groupKeys: string[]) => {
    const allSelected = groupKeys.every((k) => newPermissions.includes(k));
    if (allSelected) {
      setNewPermissions((prev) => prev.filter((k) => !groupKeys.includes(k)));
    } else {
      setNewPermissions((prev) => Array.from(new Set([...prev, ...groupKeys])));
    }
  };

  const toggleGroupPermissionsForEdit = (groupKeys: string[]) => {
    const allSelected = groupKeys.every((k) => editPermissions.includes(k));
    if (allSelected) {
      setEditPermissions((prev) => prev.filter((k) => !groupKeys.includes(k)));
    } else {
      setEditPermissions((prev) => Array.from(new Set([...prev, ...groupKeys])));
    }
  };

  const handleOpenCreateModal = () => {
    setNewName("");
    setNewEmail("");
    setNewPassword("");
    setNewPhone("");
    setNewRole("STAFF");
    setNewIsSuperAdmin(false);
    setNewPermissions(ROLE_PRESETS[1].permissions); // Varsayılan Sipariş Yöneticisi şablonu
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createAdminUser({
        name: newName,
        email: newEmail,
        password: newPassword,
        phone: newPhone || undefined,
        role: newRole,
        isSuperAdmin: newIsSuperAdmin,
        permissions: newIsSuperAdmin ? ALL_PERMISSIONS : newPermissions,
      });

      if (res.error) {
        alert(res.error);
      } else {
        setCreateModalOpen(false);
        router.refresh();
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
      alert("Yönetici oluşturulurken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditModal = (user: AdminUserItem) => {
    setEditingUser(user);
    setEditName(user.name || "");
    setEditEmail(user.email);
    setEditPassword("");
    setEditPhone(user.phone || "");
    setEditRole(user.role === "ADMIN" ? "ADMIN" : "STAFF");
    setEditIsSuperAdmin(user.isSuperAdmin);
    setEditPermissions(user.permissions || []);
    setEditIsActive(user.isActive);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setLoading(true);
    try {
      const res = await updateAdminUser(editingUser.id, {
        name: editName,
        email: editEmail,
        password: editPassword || undefined,
        phone: editPhone || undefined,
        role: editRole,
        isSuperAdmin: editIsSuperAdmin,
        permissions: editIsSuperAdmin ? ALL_PERMISSIONS : editPermissions,
        isActive: editIsActive,
      });

      if (res.error) {
        alert(res.error);
      } else {
        setEditingUser(null);
        router.refresh();
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
      alert("Güncelleme sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user: AdminUserItem) => {
    if (!confirm(`"${user.name || user.email}" yöneticisini silmek istediğinize emin misiniz?`)) return;

    setLoading(true);
    try {
      const res = await deleteAdminUser(user.id);
      if (res.error) {
        alert(res.error);
      } else {
        router.refresh();
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
      alert("Silme işlemi sırasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (user: AdminUserItem) => {
    try {
      const res = await toggleAdminUserStatus(user.id, !user.isActive);
      if (res.error) {
        alert(res.error);
      } else {
        router.refresh();
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalSuperAdmins = users.filter((u) => u.isSuperAdmin).length;
  const totalStaff = users.filter((u) => !u.isSuperAdmin).length;

  return (
    <div className="space-y-6">
      {/* İstatistik Kartları */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Toplam Yönetici / Personel</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{users.length}</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Users className="h-6 w-6" weight="bold" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tam Yetkili Süper Admin</p>
            <p className="text-2xl font-black text-emerald-800 mt-1">{totalSuperAdmins}</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Crown className="h-6 w-6" weight="bold" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kısıtlı Yetkili Personel</p>
            <p className="text-2xl font-black text-blue-800 mt-1">{totalStaff}</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <UserGear className="h-6 w-6" weight="bold" />
          </div>
        </div>
      </div>

      {/* Arama, Filtre ve Yeni Ekle Barı */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <div className="relative flex-1">
            <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="İsim, e-posta veya telefon ile ara..."
              className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-2xl shrink-0">
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                statusFilter === "ALL" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              )}
            >
              Tümü
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("ADMIN")}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                statusFilter === "ADMIN" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              )}
            >
              Süper Admin
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("STAFF")}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                statusFilter === "STAFF" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              )}
            >
              Personel
            </button>
          </div>
        </div>

        <Button
          onClick={handleOpenCreateModal}
          className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2 h-10 px-5 shadow-sm shrink-0"
        >
          <Plus className="h-4 w-4" weight="bold" />
          <span>Yeni Yönetici Ekle</span>
        </Button>
      </div>

      {/* Yönetici Listesi */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700" weight="bold" />
            <h2 className="font-heading text-base font-bold text-slate-900">
              Yönetici & Personel Listesi
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {filteredUsers.length} Kullanıcı
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredUsers.map((user) => {
            const isSelf = user.id === currentUserId;
            const permCount = user.isSuperAdmin ? ALL_PERMISSIONS.length : (user.permissions || []).length;

            return (
              <div
                key={user.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className={cn(
                    "h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 font-bold text-sm",
                    user.isSuperAdmin 
                      ? "bg-amber-100 text-amber-800 border border-amber-200" 
                      : "bg-emerald-50 text-emerald-800 border border-emerald-100"
                  )}>
                    {user.isSuperAdmin ? <Crown className="h-5 w-5" weight="bold" /> : <UserCheck className="h-5 w-5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm text-slate-900">
                        {user.name || "İsimsiz Yönetici"}
                      </h3>

                      {isSelf && (
                        <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">
                          Siz
                        </span>
                      )}

                      {user.isSuperAdmin ? (
                        <span className="text-[10px] font-black text-amber-900 bg-amber-100 border border-amber-300/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Crown className="h-3 w-3 text-amber-700" weight="fill" />
                          SÜPER ADMİN
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
                          {user.role === "ADMIN" ? "YÖNETİCİ" : "PERSONEL"}
                        </span>
                      )}

                      {user.isActive ? (
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          Aktif
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-red-800 bg-red-100 px-2 py-0.5 rounded-full">
                          Pasif (Giriş Engelli)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                      <span className="font-medium text-slate-700">{user.email}</span>
                      {user.phone && <span>• {user.phone}</span>}
                      <span>• Verilen Yetkiler: <strong className="text-emerald-700">{permCount} Yetki</strong></span>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-1">
                      Kayıt: {formatDate(user.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {/* Durum Değiştir */}
                  {!isSelf && (
                    <Button
                      onClick={() => handleToggleStatus(user)}
                      variant="outline"
                      size="sm"
                      className={cn(
                        "rounded-xl text-xs font-semibold h-9",
                        user.isActive ? "text-slate-600 hover:text-amber-700" : "text-emerald-700 hover:bg-emerald-50"
                      )}
                    >
                      {user.isActive ? "Pasife Al" : "Aktif Et"}
                    </Button>
                  )}

                  {/* Düzenle & Yetkileri Değiştir */}
                  <Button
                    onClick={() => handleOpenEditModal(user)}
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 gap-1.5 h-9"
                  >
                    <PencilSimple className="h-3.5 w-3.5 text-emerald-700" weight="bold" />
                    <span>Yetkileri Düzenle</span>
                  </Button>

                  {/* Sil */}
                  {!isSelf && (
                    <Button
                      onClick={() => handleDelete(user)}
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs font-bold text-slate-400 hover:text-red-600 hover:border-red-200 h-9 px-2.5"
                      title="Yöneticiyi Sil"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* YENİ YÖNETİCİ EKLEME MODALI (Geniş Yatay Düzen) */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent 
          style={{ width: "96vw", maxWidth: "1600px" }}
          className="max-h-[94vh] overflow-y-auto rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-2xl"
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-5 w-5 text-emerald-700" weight="bold" />
              <span>Yeni Yönetici & Personel Ekle</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-5 mt-2">
            {/* Üst Satır: Hesap Bilgileri & Süper Admin Seçeneği */}
            <div className="grid lg:grid-cols-3 gap-4">
              {/* Hesap Bilgileri */}
              <div className="lg:col-span-2 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/90 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-emerald-700" />
                  <span>Hesap & Giriş Bilgileri</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">Ad Soyad *</Label>
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Örnek Kişi"
                      className="rounded-xl text-xs bg-white h-9"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">E-Posta *</Label>
                    <Input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="hello@example.com"
                      className="rounded-xl text-xs bg-white h-9"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">Giriş Şifresi *</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="•••••••• (Min. 6)"
                      className="rounded-xl text-xs bg-white h-9"
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">Telefon</Label>
                    <Input
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="rounded-xl text-xs bg-white h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Süper Admin Kutusu */}
              <div className={cn(
                "p-4 rounded-2xl border transition-all flex flex-col justify-between gap-2",
                newIsSuperAdmin ? "bg-amber-50/90 border-amber-400" : "bg-slate-50 border-slate-200"
              )}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Crown className="h-4 w-4 text-amber-600" weight="fill" />
                    <p className="text-xs font-bold text-slate-900">Süper Admin Yetkisi</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={newIsSuperAdmin}
                    onChange={(e) => {
                      setNewIsSuperAdmin(e.target.checked);
                      if (e.target.checked) {
                        setNewRole("ADMIN");
                        setNewPermissions(ALL_PERMISSIONS);
                      }
                    }}
                    className="h-5 w-5 rounded-md text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-600 leading-tight">
                  Tüm yetkileri koşulsuz verir ve yeni yönetici ekleme/silme yetkisi tanır.
                </p>
              </div>
            </div>

            {/* Hazır Rol Şablonları (Yatay 5 Kolon) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Crown className="h-4 w-4 text-amber-600" />
                  <span>Hızlı Yetki Şablonu Seçin (1 Tıkla Doldur)</span>
                </Label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPresetForNew(preset)}
                    className={cn(
                      "p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1",
                      newIsSuperAdmin && preset.id === "SUPER_ADMIN"
                        ? "border-amber-500 bg-amber-50 shadow-2xs ring-1 ring-amber-500"
                        : !newIsSuperAdmin && newPermissions.length === preset.permissions.length && preset.id !== "SUPER_ADMIN"
                        ? "border-emerald-600 bg-emerald-50 shadow-2xs ring-1 ring-emerald-600"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white"
                    )}
                  >
                    <p className="font-bold text-xs text-slate-900 truncate">{preset.name}</p>
                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-tight">{preset.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Ayrıntılı Yetki Matrisi (Geniş 4 Kolonlu Grid) */}
            {!newIsSuperAdmin && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Key className="h-4 w-4 text-emerald-700" />
                    <span>Ayrıntılı Yetki Matrisi ({newPermissions.length}/{ALL_PERMISSIONS.length} Seçili)</span>
                  </h3>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setNewPermissions(ALL_PERMISSIONS)}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      Tümünü Seç
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={() => setNewPermissions([])}
                      className="text-xs font-bold text-slate-500 hover:underline"
                    >
                      Temizle
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {PERMISSION_GROUPS.map((group) => {
                    const groupKeys = group.permissions.map((p) => p.key);
                    const allSelected = groupKeys.every((k) => newPermissions.includes(k));
                    const someSelected = groupKeys.some((k) => newPermissions.includes(k));

                    return (
                      <div
                        key={group.id}
                        className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2.5 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-xs text-slate-900 truncate">{group.title}</h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleGroupPermissionsForNew(groupKeys)}
                              className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded-md transition-colors shrink-0",
                                allSelected
                                  ? "bg-emerald-100 text-emerald-900"
                                  : someSelected
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              )}
                            >
                              {allSelected ? "Tümü Açık" : "Grubu Seç"}
                            </button>
                          </div>

                          <div className="space-y-1.5 mt-2">
                            {group.permissions.map((perm) => {
                              const isChecked = newPermissions.includes(perm.key);
                              return (
                                <label
                                  key={perm.key}
                                  className="flex items-start gap-2 text-xs cursor-pointer p-1 rounded-md hover:bg-slate-50 transition-colors"
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => toggleNewPermission(perm.key)}
                                    className="h-3.5 w-3.5 rounded-sm text-emerald-700 focus:ring-emerald-600 mt-0.5 shrink-0 cursor-pointer"
                                  />
                                  <div className="space-y-0.5 min-w-0">
                                    <span className={cn("text-[11px] block leading-tight truncate", isChecked ? "text-slate-900 font-bold" : "text-slate-600 font-medium")}>
                                      {perm.label}
                                    </span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-2xl text-xs font-bold"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6"
              >
                {loading ? "Oluşturuluyor..." : "Yöneticiyi Kaydet"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* YÖNETİCİ DÜZENLEME MODALI (Geniş Yatay Düzen) */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent 
          style={{ width: "96vw", maxWidth: "1600px" }}
          className="max-h-[94vh] overflow-y-auto rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-2xl"
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
              <PencilSimple className="h-5 w-5 text-emerald-700" weight="bold" />
              <span>&quot;{editingUser?.name || editingUser?.email}&quot; Yetkilerini Düzenle</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-5 mt-2">
            {/* Üst Satır: Hesap Bilgileri & Süper Admin Seçeneği */}
            <div className="grid lg:grid-cols-3 gap-4">
              {/* Hesap Bilgileri */}
              <div className="lg:col-span-2 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/90 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-emerald-700" />
                  <span>Hesap Bilgileri</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">Ad Soyad *</Label>
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-xl text-xs bg-white h-9"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">E-Posta *</Label>
                    <Input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="rounded-xl text-xs bg-white h-9"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">Yeni Şifre</Label>
                    <Input
                      type="password"
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      placeholder="Değişmeyecekse boş"
                      className="rounded-xl text-xs bg-white h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-slate-800">Telefon</Label>
                    <Input
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="rounded-xl text-xs bg-white h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Süper Admin Kutusu */}
              <div className={cn(
                "p-4 rounded-2xl border transition-all flex flex-col justify-between gap-2",
                editIsSuperAdmin ? "bg-amber-50/90 border-amber-400" : "bg-slate-50 border-slate-200"
              )}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Crown className="h-4 w-4 text-amber-600" weight="fill" />
                    <p className="text-xs font-bold text-slate-900">Tam Yetkili Süper Admin</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={editIsSuperAdmin}
                    onChange={(e) => {
                      setEditIsSuperAdmin(e.target.checked);
                      if (e.target.checked) {
                        setEditRole("ADMIN");
                        setEditPermissions(ALL_PERMISSIONS);
                      }
                    }}
                    className="h-5 w-5 rounded-md text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-600 leading-tight">
                  Tüm yetkileri koşulsuz verir ve yeni yönetici ekleme/silme yetkisi tanır.
                </p>
              </div>
            </div>

            {/* Hazır Rol Şablonları */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Crown className="h-4 w-4 text-amber-600" />
                  <span>Hazır Rol Şablonu Uygula</span>
                </Label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPresetForEdit(preset)}
                    className={cn(
                      "p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1",
                      editIsSuperAdmin && preset.id === "SUPER_ADMIN"
                        ? "border-amber-500 bg-amber-50 shadow-2xs ring-1 ring-amber-500"
                        : !editIsSuperAdmin && editPermissions.length === preset.permissions.length && preset.id !== "SUPER_ADMIN"
                        ? "border-emerald-600 bg-emerald-50 shadow-2xs ring-1 ring-emerald-600"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white"
                    )}
                  >
                    <p className="font-bold text-xs text-slate-900 truncate">{preset.name}</p>
                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-tight">{preset.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Ayrıntılı Yetki Matrisi (Geniş 4 Kolonlu Grid) */}
            {!editIsSuperAdmin && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Key className="h-4 w-4 text-emerald-700" />
                    <span>Ayrıntılı Yetki Matrisi ({editPermissions.length}/{ALL_PERMISSIONS.length} Seçili)</span>
                  </h3>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditPermissions(ALL_PERMISSIONS)}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      Tümünü Seç
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={() => setEditPermissions([])}
                      className="text-xs font-bold text-slate-500 hover:underline"
                    >
                      Temizle
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {PERMISSION_GROUPS.map((group) => {
                    const groupKeys = group.permissions.map((p) => p.key);
                    const allSelected = groupKeys.every((k) => editPermissions.includes(k));
                    const someSelected = groupKeys.some((k) => editPermissions.includes(k));

                    return (
                      <div
                        key={group.id}
                        className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2.5 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-xs text-slate-900 truncate">{group.title}</h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleGroupPermissionsForEdit(groupKeys)}
                              className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded-md transition-colors shrink-0",
                                allSelected
                                  ? "bg-emerald-100 text-emerald-900"
                                  : someSelected
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              )}
                            >
                              {allSelected ? "Tümü Açık" : "Grubu Seç"}
                            </button>
                          </div>

                          <div className="space-y-1.5 mt-2">
                            {group.permissions.map((perm) => {
                              const isChecked = editPermissions.includes(perm.key);
                              return (
                                <label
                                  key={perm.key}
                                  className="flex items-start gap-2 text-xs cursor-pointer p-1 rounded-md hover:bg-slate-50 transition-colors"
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => toggleEditPermission(perm.key)}
                                    className="h-3.5 w-3.5 rounded-sm text-emerald-700 focus:ring-emerald-600 mt-0.5 shrink-0 cursor-pointer"
                                  />
                                  <div className="space-y-0.5 min-w-0">
                                    <span className={cn("text-[11px] block leading-tight truncate", isChecked ? "text-slate-900 font-bold" : "text-slate-600 font-medium")}>
                                      {perm.label}
                                    </span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editIsActive}
                  onChange={(e) => setEditIsActive(e.target.checked)}
                  className="h-4 w-4 rounded-md text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span>Yönetici Hesabı Aktif (Giriş Yapabilir)</span>
              </label>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingUser(null)}
                  className="rounded-2xl text-xs font-bold"
                >
                  Vazgeç
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6"
                >
                  {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
