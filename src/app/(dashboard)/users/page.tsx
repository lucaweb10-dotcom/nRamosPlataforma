"use client";

import { useState, useEffect } from "react";
import { Users, Plus, Loader2, Mail, Shield, Trash2, Edit2, Crown, UserCog, Search, X, Check, Percent, ArrowUpDown, TrendingUp, Eye, EyeOff, Lock, CheckCircle2, AlertCircle, MoreVertical, UserX } from "lucide-react";
import { getCompanyUsersAction, createUserAction, updateUserRoleAction, deleteUserAction, updateUserDataAction } from "@/actions/users";
import { validatePassword, getPasswordStrengthColor, getPasswordStrengthLabel } from "@/lib/utils/passwordValidation";
import { updateCommissionRateAction } from "@/actions/updateCommissionRate";
import { getUserProfileAction } from "@/actions/getUserProfile";
import { useToast } from "@/components/providers/ToastProvider";
import { ROLE_LABELS, ROLE_DESCRIPTIONS, AVAILABLE_ROLES, type UserRole } from "@/lib/permissions/roles";

type User = {
  id: string;
  email?: string;
  full_name: string;
  role: UserRole;
  participates_in_commissions?: boolean;
  commission_rate?: number;
  avatar_url?: string;
  created_at: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingCommissionUserId, setEditingCommissionUserId] = useState<string | null>(null);
  const [editCommissionRate, setEditCommissionRate] = useState<number>(0);
  const [editingUserData, setEditingUserData] = useState<User | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [showEditConfirmPassword, setShowEditConfirmPassword] = useState(false);
  const [editPasswordValidation, setEditPasswordValidation] = useState(validatePassword(""));
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<UserRole | "all">("all");
  const [sortBy, setSortBy] = useState<"name" | "role" | "date">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const toast = useToast();

  const [inviteData, setInviteData] = useState({
    email: "",
    full_name: "",
    role: "VENDEDOR" as UserRole,
    password: "",
    confirmPassword: "",
    participates_in_commissions: false,
    commission_rate: 5.0,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState(validatePassword(""));
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    
    const [usersResult, profileResult] = await Promise.all([
      getCompanyUsersAction(),
      getUserProfileAction(),
    ]);

    if (usersResult.error) {
      setError(usersResult.error);
      toast.error("Erro ao carregar", usersResult.error);
    } else {
      setUsers(usersResult.data as User[]);
    }

    if (!profileResult.error && profileResult.data) {
      setCurrentUser(profileResult.data);
    }

    setIsLoading(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar senhas antes de enviar
    if (!passwordValidation.isValid) {
      toast.error("Senha inválida", passwordValidation.errors[0]);
      return;
    }

    if (inviteData.password !== inviteData.confirmPassword) {
      toast.error("Senhas não coincidem", "As senhas digitadas não são iguais");
      return;
    }

    setIsSubmitting(true);

    const { error } = await createUserAction({
      email: inviteData.email,
      full_name: inviteData.full_name,
      role: inviteData.role,
      password: inviteData.password,
      participates_in_commissions: inviteData.participates_in_commissions,
      commission_rate: inviteData.commission_rate,
    });

    if (error) {
      toast.error("Erro ao criar colaborador", error);
    } else {
      toast.success("Colaborador criado", `${inviteData.full_name} foi cadastrado com sucesso e já pode fazer login`);
      setShowInviteForm(false);
      setInviteData({ email: "", full_name: "", role: "VENDEDOR", password: "", confirmPassword: "", participates_in_commissions: false, commission_rate: 5.0 });
      setPasswordValidation(validatePassword(""));
      setPasswordsMatch(true);
      loadData();
    }

    setIsSubmitting(false);
  };

  const handleUpdateRole = async (userId: string, newRole: UserRole) => {
    const { error } = await updateUserRoleAction(userId, newRole);

    if (error) {
      toast.error("Erro ao atualizar cargo", error);
    } else {
      toast.success("Cargo atualizado", "O cargo do colaborador foi alterado com sucesso");
      setEditingUserId(null);
      loadData();
    }
  };

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`Tem certeza que deseja remover ${userName} do sistema?`)) return;

    const { error } = await deleteUserAction(userId);

    if (error) {
      toast.error("Erro ao remover colaborador", error);
    } else {
      toast.success("Colaborador removido", `${userName} foi removido do sistema`);
      loadData();
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUserData) return;

    if (editFormData.password) {
      if (!editPasswordValidation.isValid) {
        toast.error("Senha inválida", editPasswordValidation.errors[0]);
        return;
      }

      if (editFormData.password !== editFormData.confirmPassword) {
        toast.error("Senhas não coincidem", "As senhas digitadas não são iguais");
        return;
      }
    }

    setIsSubmitting(true);

    const updateData: any = {
      full_name: editFormData.full_name.trim(),
      email: editFormData.email.trim().toLowerCase(),
      role: editingUserData.role,
      participates_in_commissions: Boolean(editingUserData.participates_in_commissions),
      commission_rate: Number(editingUserData.commission_rate) || 0,
    };

    if (editFormData.password) {
      updateData.password = editFormData.password;
    }

    console.log("[DEBUG] Dados sendo enviados para updateUserDataAction:", updateData);

    try {
      const result = await updateUserDataAction(editingUserData.id, updateData);

      if (result.error) {
        toast.error("Erro ao atualizar", result.error);
      } else {
        toast.success("Colaborador atualizado", `${editFormData.full_name} foi atualizado com sucesso`);
        setShowEditModal(false);
        setEditingUserData(null);
        setEditFormData({ full_name: "", email: "", password: "", confirmPassword: "" });
        setEditPasswordValidation(validatePassword(""));
        await loadData();
      }
    } catch (err) {
      toast.error("Erro crítico", "Ocorreu um erro inesperado ao salvar os dados.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCommissionRate = (userId: string, currentRate: number) => {
    setEditingCommissionUserId(userId);
    setEditCommissionRate(currentRate);
  };

  const handleUpdateCommissionRate = async (userId: string) => {
    const { error } = await updateCommissionRateAction(userId, editCommissionRate);

    if (error) {
      toast.error("Erro ao atualizar taxa", error);
    } else {
      toast.success("Taxa atualizada", "Taxa de comiss\u00e3o foi alterada com sucesso");
      setEditingCommissionUserId(null);
      loadData();
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "ADMIN":
        return <Crown className="w-4 h-4 text-[#FB3640]" />;
      case "ADMINISTRATIVO":
        return <Shield className="w-4 h-4 text-[#3FA7FF]" />;
      case "VENDEDOR":
        return <Users className="w-4 h-4 text-[#2ECC71]" />;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "ADMIN":
        return "bg-[#FB3640]/10 text-[#FB3640] border-[#FB3640]/20";
      case "ADMINISTRATIVO":
        return "bg-[#3FA7FF]/10 text-[#3FA7FF] border-[#3FA7FF]/20";
      case "VENDEDOR":
        return "bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/20";
    }
  };

  const isAdmin = currentUser?.role === "ADMIN";

  // Filter and sort users
  const filteredAndSortedUsers = users
    .filter((user) => {
      const matchesSearch = user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesRole = filterRole === "all" || user.role === filterRole;
      return matchesSearch && matchesRole;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "name":
          comparison = a.full_name.localeCompare(b.full_name);
          break;
        case "role":
          comparison = a.role.localeCompare(b.role);
          break;
        case "date":
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  // Statistics
  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === "ADMIN").length,
    administrative: users.filter(u => u.role === "ADMINISTRATIVO").length,
    sellers: users.filter(u => u.role === "VENDEDOR").length,
  };

  const toggleSort = (column: "name" | "role" | "date") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando colaboradores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Gestão de Colaboradores</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">Gerencie os usuários da sua empresa</p>
        </div>
        <div className="bg-[#FB3640]/10 border border-[#FB3640] rounded-lg p-4">
          <p className="text-sm text-[#FB3640]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Gestão de Colaboradores</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">
            {showInviteForm
              ? "Cadastrar novo colaborador"
              : `${users.length} ${users.length === 1 ? "colaborador" : "colaboradores"} na empresa`}
          </p>
        </div>
        {isAdmin && !showInviteForm && (
          <button
            onClick={() => setShowInviteForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Adicionar Colaborador
          </button>
        )}
      </div>

      {/* STATISTICS */}
      {!showInviteForm && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 bg-[#3FA7FF]/10 rounded">
                <Users className="w-3.5 h-3.5 text-[#3FA7FF]" />
              </div>
              <p className="text-xs font-medium text-[#A8B0AD]">Total</p>
            </div>
            <p className="text-xl font-bold text-[#DADADA]">{stats.total}</p>
          </div>
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 bg-[#FB3640]/10 rounded">
                <Crown className="w-3.5 h-3.5 text-[#FB3640]" />
              </div>
              <p className="text-xs font-medium text-[#A8B0AD]">Admins</p>
            </div>
            <p className="text-xl font-bold text-[#DADADA]">{stats.admins}</p>
          </div>
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 bg-[#3FA7FF]/10 rounded">
                <Shield className="w-3.5 h-3.5 text-[#3FA7FF]" />
              </div>
              <p className="text-xs font-medium text-[#A8B0AD]">Admins</p>
            </div>
            <p className="text-xl font-bold text-[#DADADA]">{stats.administrative}</p>
          </div>
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 bg-[#2ECC71]/10 rounded">
                <TrendingUp className="w-3.5 h-3.5 text-[#2ECC71]" />
              </div>
              <p className="text-xs font-medium text-[#A8B0AD]">Vendedores</p>
            </div>
            <p className="text-xl font-bold text-[#DADADA]">{stats.sellers}</p>
          </div>
        </div>
      )}

      {/* ALERTA DE PERMISSÃO */}
      {!isAdmin && (
        <div className="bg-[#F5A524]/10 border border-[#F5A524]/20 rounded-lg p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-[#F5A524] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#F5A524]">Acesso Limitado</p>
            <p className="text-xs text-[#A8B0AD] mt-1">
              Apenas o ADMINISTRADOR pode cadastrar novos colaboradores e alterar cargos.
            </p>
          </div>
        </div>
      )}

      {/* FORMULÁRIO DE CONVITE */}
      {showInviteForm && isAdmin && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-[#FB3640]/10 rounded-lg">
              <Users className="w-5 h-5 text-[#FB3640]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#DADADA]">Cadastrar Novo Colaborador</h2>
              <p className="text-xs text-[#A8B0AD]">
                Defina os dados de acesso do novo colaborador
              </p>
            </div>
          </div>

          <form onSubmit={handleInvite} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={inviteData.full_name}
                  onChange={(e) => setInviteData({ ...inviteData, full_name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                  placeholder="João Silva"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={inviteData.email}
                  onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                  placeholder="joao@empresa.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Cargo *
                </label>
                <select
                  required
                  value={inviteData.role}
                  onChange={(e) => setInviteData({ ...inviteData, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
                >
                  {AVAILABLE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#A8B0AD] mt-2">
                  {ROLE_DESCRIPTIONS[inviteData.role]}
                </p>
              </div>

            </div>

            {/* TAXA DE COMISSÃO */}
            <div className="bg-[#071A13] border border-[#19352D] rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
                  <Percent className="w-4 h-4 text-[#2ECC71]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#DADADA]">Taxa de Comissão</h3>
                  <p className="text-xs text-[#A8B0AD] mt-0.5">Defina o percentual de comissão para este colaborador</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Percentual (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={inviteData.commission_rate}
                  onChange={(e) => setInviteData({ ...inviteData, commission_rate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-[#0E1F18] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#2ECC71] transition-colors"
                  placeholder="0.00"
                />
                <p className="text-xs text-[#A8B0AD] mt-2">
                  Percentual aplicado sobre o valor de cada venda. Use 0 se o colaborador não participa de comissões.
                </p>
              </div>
            </div>

            {/* CAMPOS DE SENHA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Senha *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={inviteData.password}
                    onChange={(e) => {
                      const newPassword = e.target.value;
                      setInviteData({ ...inviteData, password: newPassword });
                      setPasswordValidation(validatePassword(newPassword));
                      setPasswordsMatch(newPassword === inviteData.confirmPassword);
                    }}
                    className="w-full px-3 py-2 pr-10 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                    placeholder="Digite uma senha forte"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] hover:text-[#DADADA] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {inviteData.password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-2">
                      <div 
                        className="h-1 flex-1 rounded-full transition-all"
                        style={{ 
                          backgroundColor: getPasswordStrengthColor(passwordValidation.strength),
                          opacity: 0.3 
                        }}
                      />
                      <span 
                        className="text-xs font-medium"
                        style={{ color: getPasswordStrengthColor(passwordValidation.strength) }}
                      >
                        {getPasswordStrengthLabel(passwordValidation.strength)}
                      </span>
                    </div>
                    {!passwordValidation.isValid && (
                      <div className="space-y-1">
                        {passwordValidation.errors.map((error, idx) => (
                          <p key={idx} className="text-xs text-[#FB3640] flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {error}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Confirmar Senha *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={inviteData.confirmPassword}
                    onChange={(e) => {
                      const newConfirm = e.target.value;
                      setInviteData({ ...inviteData, confirmPassword: newConfirm });
                      setPasswordsMatch(inviteData.password === newConfirm);
                    }}
                    className="w-full px-3 py-2 pr-10 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
                    placeholder="Digite a senha novamente"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] hover:text-[#DADADA] transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {inviteData.confirmPassword && (
                  <div className="mt-2">
                    {passwordsMatch ? (
                      <p className="text-xs text-[#2ECC71] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        As senhas coincidem
                      </p>
                    ) : (
                      <p className="text-xs text-[#FB3640] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        As senhas não coincidem
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* REQUISITOS DE SENHA */}
            <div className="bg-[#071A13] border border-[#19352D] rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Lock className="w-4 h-4 text-[#A8B0AD]" />
                <h3 className="text-sm font-medium text-[#DADADA]">Requisitos de Senha</h3>
              </div>
              <div className="space-y-2 text-xs text-[#A8B0AD]">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${inviteData.password.length >= 6 ? 'bg-[#2ECC71]' : 'bg-[#19352D]'}`} />
                  Mínimo 6 caracteres
                </div>
                <div className="mt-3 pt-3 border-t border-[#19352D]">
                  <p className="text-[10px] text-[#A8B0AD]">
                    💡 <span className="font-medium">Dica:</span> Senhas mais longas (8+ caracteres) são mais seguras
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#19352D]">
              <button
                type="button"
                onClick={() => {
                  setShowInviteForm(false);
                  setInviteData({ email: "", full_name: "", role: "VENDEDOR", password: "", confirmPassword: "", participates_in_commissions: false, commission_rate: 5.0 });
                  setPasswordValidation(validatePassword(""));
                  setPasswordsMatch(true);
                }}
                disabled={isSubmitting}
                className="px-6 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Criar Colaborador
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SEARCH AND FILTERS */}
      {!showInviteForm && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 flex items-center gap-2 bg-[#071A13] border border-[#19352D] rounded-lg px-3 py-2 focus-within:border-[#FB3640] transition-colors">
              <Search className="w-4 h-4 text-[#A8B0AD] flex-shrink-0" />
              <input
                type="text"
                placeholder="Buscar por nome ou e-mail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent text-[#DADADA] placeholder:text-[#A8B0AD]/60 focus:outline-none"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as UserRole | "all")}
              className="px-4 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors appearance-none cursor-pointer"
              style={{ paddingRight: '2.5rem' }}
            >
              <option value="all">Todos os Cargos</option>
              {AVAILABLE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* LISTA DE COLABORADORES */}
      {!showInviteForm && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13] border-b border-[#19352D]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    <button
                      onClick={() => toggleSort("name")}
                      className="flex items-center gap-1 hover:text-[#DADADA] transition-colors"
                    >
                      Colaborador
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    E-mail
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-[#A8B0AD] uppercase">
                    <button
                      onClick={() => toggleSort("role")}
                      className="flex items-center gap-1 hover:text-[#DADADA] transition-colors mx-auto"
                    >
                      Cargo
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-[#A8B0AD] uppercase">
                    <button
                      onClick={() => toggleSort("date")}
                      className="flex items-center gap-1 hover:text-[#DADADA] transition-colors mx-auto"
                    >
                      Desde
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  {isAdmin && (
                    <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {filteredAndSortedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="px-4 py-12 text-center">
                      <Users className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
                      <p className="text-sm text-[#A8B0AD]">
                        {searchTerm || filterRole !== "all"
                          ? "Nenhum colaborador encontrado com os filtros aplicados"
                          : "Nenhum colaborador encontrado"}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredAndSortedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-[#071A13] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {user.avatar_url ? (
                            <img
                              src={user.avatar_url}
                              alt={user.full_name}
                              className="w-10 h-10 rounded-full border border-[#19352D]"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#19352D] flex items-center justify-center">
                              <Users className="w-5 h-5 text-[#A8B0AD]" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-[#DADADA]">{user.full_name}</p>
                            {user.id === currentUser?.id && (
                              <span className="text-xs text-[#F5A524]">Você</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-[#A8B0AD]">{user.email || "N/A"}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-center gap-1">
                          {editingUserId === user.id && isAdmin && user.id !== currentUser?.id ? (
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateRole(user.id, e.target.value as UserRole)}
                              onBlur={() => setEditingUserId(null)}
                              autoFocus
                              className="px-2 py-1 bg-[#071A13] border border-[#FB3640] rounded text-xs text-[#DADADA] focus:outline-none"
                            >
                              {AVAILABLE_ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {ROLE_LABELS[role]}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span
                              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border ${getRoleColor(
                                user.role
                              )}`}
                            >
                              {getRoleIcon(user.role)}
                              {ROLE_LABELS[user.role]}
                            </span>
                          )}
                          {user.commission_rate !== undefined && user.commission_rate > 0 && (
                            <span className="text-[10px] text-[#2ECC71]/60 font-medium">
                              {user.commission_rate % 1 === 0 ? user.commission_rate : user.commission_rate.toFixed(1)}% de comissão
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <p className="text-sm text-[#A8B0AD]">
                          {new Date(user.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end">
                            {user.id !== currentUser?.id && (
                              <div className="relative">
                                <button
                                  onClick={() => setEditingUserData(editingUserData?.id === user.id ? null : user)}
                                  className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
                                  title="Opções"
                                >
                                  <MoreVertical className="w-5 h-5 text-[#A8B0AD]" />
                                </button>
                                
                                {editingUserData?.id === user.id && (
                                  <>
                                    <div 
                                      className="fixed inset-0 z-10" 
                                      onClick={() => setEditingUserData(null)}
                                    />
                                    <div className="absolute right-0 bottom-full mb-1 w-44 bg-[#0E1F18] border border-[#19352D] rounded-lg shadow-xl z-20 overflow-hidden">
                                      <button
                                        onClick={() => {
                                          setEditFormData({
                                            full_name: user.full_name,
                                            email: user.email || "",
                                            password: "",
                                            confirmPassword: "",
                                          });
                                          setEditingUserData({ ...user });
                                          setShowEditModal(true);
                                        }}
                                        className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#19352D] transition-colors text-left"
                                      >
                                        <Edit2 className="w-4 h-4 text-[#3FA7FF]" />
                                        <span className="text-sm text-[#DADADA]">Editar</span>
                                      </button>
                                      <div className="border-t border-[#19352D]" />
                                      <button
                                        onClick={() => {
                                          setEditingUserData(null);
                                          handleDelete(user.id, user.full_name);
                                        }}
                                        className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#FB3640]/10 transition-colors text-left"
                                      >
                                        <Trash2 className="w-4 h-4 text-[#FB3640]" />
                                        <span className="text-sm text-[#FB3640]">Remover</span>
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LEGENDA DE CARGOS */}
      {!showInviteForm && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <h3 className="text-sm font-semibold text-[#DADADA] mb-4">Hierarquia de Cargos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AVAILABLE_ROLES.map((role) => (
              <div key={role} className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${getRoleColor(role).split(" ")[0]}`}>
                  {getRoleIcon(role)}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#DADADA]">{ROLE_LABELS[role]}</p>
                  <p className="text-xs text-[#A8B0AD] mt-1">{ROLE_DESCRIPTIONS[role]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL DE EDIÇÃO */}
      {showEditModal && editingUserData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#0E1F18] border-b border-[#19352D] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
                  <Edit2 className="w-5 h-5 text-[#3FA7FF]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#DADADA]">Editar Colaborador</h2>
                  <p className="text-xs text-[#A8B0AD]">Atualize os dados de {editingUserData.full_name}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUserData(null);
                  setEditFormData({ full_name: "", email: "", password: "", confirmPassword: "" });
                  setEditPasswordValidation(validatePassword(""));
                }}
                className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-[#A8B0AD]" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* INFORMAÇÕES BÁSICAS */}
              <div>
                <h3 className="text-sm font-semibold text-[#DADADA] mb-4 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Informações Básicas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      value={editFormData.full_name}
                      onChange={(e) => setEditFormData({ ...editFormData, full_name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#3FA7FF] transition-colors"
                      placeholder="João Silva"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                      E-mail
                    </label>
                    <input
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#3FA7FF] transition-colors"
                      placeholder="joao@empresa.com"
                    />
                  </div>
                </div>
              </div>

              {/* CARGO E PERMISSÕES */}
              <div>
                <h3 className="text-sm font-semibold text-[#DADADA] mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Cargo e Permissões
                </h3>
                <div>
                  <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                    Cargo
                  </label>
                  <select
                    value={editingUserData.role}
                    onChange={(e) => {
                      const newRole = e.target.value as UserRole;
                      setEditingUserData({ ...editingUserData, role: newRole });
                    }}
                    className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#3FA7FF] transition-colors"
                  >
                    {AVAILABLE_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-[#A8B0AD] mt-2">
                    {ROLE_DESCRIPTIONS[editingUserData.role]}
                  </p>
                </div>
              </div>

              {/* TAXA DE COMISSÃO */}
              <div className="bg-[#071A13] border border-[#19352D] rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
                    <Percent className="w-4 h-4 text-[#2ECC71]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#DADADA]">Taxa de Comissão</h3>
                    <p className="text-xs text-[#A8B0AD] mt-0.5">Defina o percentual de comissão para este colaborador</p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                    Percentual (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={editingUserData.commission_rate || 0}
                    onChange={(e) => setEditingUserData({ ...editingUserData, commission_rate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-[#0E1F18] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#2ECC71] transition-colors"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-[#A8B0AD] mt-2">
                    Percentual aplicado sobre o valor de cada venda. Use 0 se o colaborador não participa de comissões.
                  </p>
                </div>
              </div>

              {/* ALTERAR SENHA */}
              <div>
                <h3 className="text-sm font-semibold text-[#DADADA] mb-4 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Alterar Senha (Opcional)
                </h3>
                <p className="text-xs text-[#A8B0AD] mb-4">
                  Deixe em branco se não quiser alterar a senha
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                      Nova Senha
                    </label>
                    <div className="relative">
                      <input
                        type={showEditPassword ? "text" : "password"}
                        value={editFormData.password}
                        onChange={(e) => {
                          const newPassword = e.target.value;
                          setEditFormData({ ...editFormData, password: newPassword });
                          setEditPasswordValidation(validatePassword(newPassword));
                        }}
                        className="w-full px-3 py-2 pr-10 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#3FA7FF] transition-colors"
                        placeholder="Digite uma nova senha"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEditPassword(!showEditPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] hover:text-[#DADADA] transition-colors"
                      >
                        {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {editFormData.password && !editPasswordValidation.isValid && (
                      <div className="mt-2 space-y-1">
                        {editPasswordValidation.errors.map((error, idx) => (
                          <p key={idx} className="text-xs text-[#FB3640] flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {error}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                      Confirmar Nova Senha
                    </label>
                    <div className="relative">
                      <input
                        type={showEditConfirmPassword ? "text" : "password"}
                        value={editFormData.confirmPassword}
                        onChange={(e) => setEditFormData({ ...editFormData, confirmPassword: e.target.value })}
                        className="w-full px-3 py-2 pr-10 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#3FA7FF] transition-colors"
                        placeholder="Confirme a nova senha"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEditConfirmPassword(!showEditConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] hover:text-[#DADADA] transition-colors"
                      >
                        {showEditConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {editFormData.password && editFormData.confirmPassword && (
                      <div className="mt-2">
                        {editFormData.password === editFormData.confirmPassword ? (
                          <p className="text-xs text-[#2ECC71] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            As senhas coincidem
                          </p>
                        ) : (
                          <p className="text-xs text-[#FB3640] flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            As senhas não coincidem
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-[#0E1F18] border-t border-[#19352D] px-6 py-4 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUserData(null);
                  setEditFormData({ full_name: "", email: "", password: "", confirmPassword: "" });
                  setEditPasswordValidation(validatePassword(""));
                }}
                className="px-6 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleUpdateUser}
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#3FA7FF] text-white rounded-lg font-medium hover:bg-[#3FA7FF]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Salvar Alterações
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
