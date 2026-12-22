import { Citation, LiteratureResult } from '../types/neuro';

export function formatAPA(c: Citation): string {
  const doiStr = c.doi ? ` https://doi.org/${c.doi}` : '';
  return `${c.authors} (${c.year}). ${c.title}. ${c.journal}.${doiStr}`;
}

export function formatBibTeX(c: Citation): string {
  const safeKey = c.id.replace(/[^a-zA-Z0-9_]/g, '');
  const lines = [
    `@article{${safeKey},`,
    `  author  = {${c.authors}},`,
    `  year    = {${c.year}},`,
    `  title   = {${c.title}},`,
    `  journal = {${c.journal}},`,
  ];
  if (c.doi) {
    lines.push(`  doi     = {${c.doi}},`);
  }
  lines.push('}');
  return lines.join('\n');
}

export function formatLiteratureBibTeX(item: LiteratureResult): string {
  const key = `ref_${item.year}_${item.id.slice(-6).replace(/[^a-zA-Z0-9]/g, '')}`;
  const lines = [
    `@article{${key},`,
    `  author  = {${item.authors}},`,
    `  year    = {${item.year}},`,
    `  title   = {${item.title}},`,
    `  journal = {${item.journal}},`,
  ];
  if (item.doi) lines.push(`  doi     = {${item.doi}},`);
  lines.push(`  url     = {${item.url}},`);
  lines.push('}');
  return lines.join('\n');
}

/**
 * Queries OpenAlex (CORS-friendly scholarly graph) and falls back to NCBI PubMed E-utilities.
 */
export async function searchScientificLiterature(
  query: string,
  source: 'OpenAlex' | 'PubMed' = 'OpenAlex'
): Promise<LiteratureResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  if (source === 'OpenAlex') {
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(
      trimmed
    )}&per-page=8&sort=cited_by_count:desc&select=id,title,publication_year,authorships,primary_location,doi,cited_by_count`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`OpenAlex HTTP ${res.status}`);
    const data = await res.json();

    interface OpenAlexWork {
      id: string;
      title?: string;
      publication_year?: number;
      cited_by_count?: number;
      doi?: string;
      authorships?: { author?: { display_name?: string } }[];
      primary_location?: { source?: { display_name?: string } };
    }

    return ((data.results ?? []) as OpenAlexWork[]).map((w) => {
      const authorsArr = (w.authorships ?? [])
        .slice(0, 4)
        .map((a) => a.author?.display_name)
        .filter(Boolean);
      const authors =
        authorsArr.length > 0
          ? authorsArr.join(', ') + ((w.authorships?.length ?? 0) > 4 ? ' et al.' : '')
          : 'Autores no especificados';
      const cleanDoi = w.doi ? w.doi.replace(/^https?:\/\/doi\.org\//i, '') : undefined;

      return {
        id: w.id,
        title: w.title || 'Sin título',
        authors,
        year: String(w.publication_year ?? 's.f.'),
        journal: w.primary_location?.source?.display_name || 'Publicación científica',
        doi: cleanDoi,
        url: cleanDoi ? `https://doi.org/${cleanDoi}` : w.id,
        source: 'OpenAlex',
        citedByCount: w.cited_by_count,
      };
    });
  }

  // PubMed NCBI E-utilities
  const esearchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
    trimmed
  )}&retmax=8&sort=relevance&retmode=json`;
  const searchRes = await fetch(esearchUrl);
  if (!searchRes.ok) throw new Error(`PubMed HTTP ${searchRes.status}`);
  const searchJson = await searchRes.json();
  const ids: string[] = searchJson?.esearchresult?.idlist ?? [];
  if (ids.length === 0) return [];

  const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(
    ','
  )}&retmode=json`;
  const sumRes = await fetch(summaryUrl);
  if (!sumRes.ok) throw new Error(`PubMed summary HTTP ${sumRes.status}`);
  const sumJson = await sumRes.json();
  const resultMap = sumJson?.result ?? {};

  return ids
    .map((pmid): LiteratureResult | null => {
      const item = resultMap[pmid];
      if (!item) return null;
      const authorsList: { name: string }[] = item.authors ?? [];
      const authors =
        authorsList.length > 0
          ? authorsList
              .slice(0, 4)
              .map((a) => a.name)
              .join(', ') + (authorsList.length > 4 ? ' et al.' : '')
          : 'Autores no listados';
      const doiObj = (item.articleids ?? []).find(
        (x: { idtype: string; value: string }) => x.idtype === 'doi'
      );
      const yearMatch = String(item.pubdate ?? '').match(/\d{4}/);

      return {
        id: `pmid_${pmid}`,
        title: item.title || 'Sin título',
        authors,
        year: yearMatch ? yearMatch[0] : 's.f.',
        journal: item.fulljournalname || item.source || 'PubMed',
        doi: doiObj?.value,
        url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
        source: 'PubMed',
      };
    })
    .filter((x): x is LiteratureResult => x !== null);
}
