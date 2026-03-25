/**
 * Validação de Senha Simples
 * Requisitos:
 * - Mínimo 6 caracteres
 */

export type PasswordValidationResult = {
  isValid: boolean;
  errors: string[];
  strength: "weak" | "medium" | "strong";
};

export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = [];
  let strength: "weak" | "medium" | "strong" = "weak";

  // Verificar comprimento mínimo
  if (password.length < 6) {
    errors.push("A senha deve ter no mínimo 6 caracteres");
  }

  // Calcular força da senha baseado apenas no comprimento
  if (password.length >= 12) {
    strength = "strong";
  } else if (password.length >= 8) {
    strength = "medium";
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
}

export function getPasswordStrengthColor(strength: "weak" | "medium" | "strong"): string {
  switch (strength) {
    case "strong":
      return "#2ECC71"; // Verde
    case "medium":
      return "#F5A524"; // Amarelo
    case "weak":
      return "#FB3640"; // Vermelho
  }
}

export function getPasswordStrengthLabel(strength: "weak" | "medium" | "strong"): string {
  switch (strength) {
    case "strong":
      return "Senha forte";
    case "medium":
      return "Senha média";
    case "weak":
      return "Senha fraca";
  }
}
