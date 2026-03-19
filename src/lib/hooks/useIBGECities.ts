import { useState, useEffect } from "react";

export type IBGECity = {
  id: number;
  nome: string;
  microrregiao: {
    mesorregiao: {
      UF: {
        id: number;
        sigla: string;
        nome: string;
      };
    };
  };
};

// Cache em memória fora do hook para persistir entre renders e componentes (Origem/Destino)
let cachedIBGECities: { city: string; state: string; normalized: string }[] | null = null;

const normalizeString = (str: string) => {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

export function useIBGECities(search: string) {
  const [cities, setCities] = useState<{ city: string; state: string }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const searchTerm = normalizeString(search);
    
    if (searchTerm.length < 3) {
      setCities([]);
      return;
    }

    const loadAndFilter = async () => {
      setLoading(true);
      try {
        if (!cachedIBGECities) {
          const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/municipios`);
          const data: IBGECity[] = await response.json();
          
          cachedIBGECities = data
            .filter(c => c.nome && c.microrregiao?.mesorregiao?.UF?.sigla)
            .map(c => ({
              city: c.nome,
              state: c.microrregiao.mesorregiao.UF.sigla,
              normalized: normalizeString(c.nome)
            }));
        }

        // Filtro inteligente: prioriza StartsWith, depois Includes
        const startsWithMatches: any[] = [];
        const includesMatches: any[] = [];

        cachedIBGECities.forEach(item => {
          if (item.normalized.startsWith(searchTerm)) {
            startsWithMatches.push(item);
          } else if (item.normalized.includes(searchTerm)) {
            includesMatches.push(item);
          }
        });

        const filtered = [...startsWithMatches, ...includesMatches]
          .slice(0, 10)
          .map(({ city, state }) => ({ city, state }));
          
        setCities(filtered);
      } catch (err) {
        console.error("Erro IBGE:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAndFilter();
  }, [search]);

  return { cities, loading };
}
