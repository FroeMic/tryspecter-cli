import Table from 'cli-table3';
import type {
  Company,
  CompanySearchResult,
  Person,
  CompanyPerson,
  CompanyList,
  PeopleList,
  SavedSearch,
  TalentSignal,
  InvestorInterestSignal,
  EntityMatch,
} from '../api/types.js';

function truncate(str: string | undefined | null, maxLength: number): string {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function formatCompaniesTable(companies: Company[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'Domain', 'Stage', 'Employees', 'Location'],
    colWidths: [20, 25, 20, 12, 10, 20],
    wordWrap: true,
  });

  for (const c of companies) {
    table.push([
      truncate(c.id, 18),
      truncate(c.organization_name, 23),
      truncate(c.website?.domain, 18),
      truncate(c.growth_stage, 10),
      c.employee_count?.toString() ?? '',
      truncate(c.hq?.city, 18),
    ]);
  }

  return table.toString();
}

export function formatCompanySearchTable(companies: CompanySearchResult[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'Domain', 'Founded', 'Location'],
    colWidths: [20, 30, 25, 10, 25],
    wordWrap: true,
  });

  for (const c of companies) {
    table.push([
      truncate(c.id, 18),
      truncate(c.name, 28),
      truncate(c.domain, 23),
      c.founded_year?.toString() ?? '',
      truncate(c.hq?.city, 23),
    ]);
  }

  return table.toString();
}

export function formatPeopleTable(people: Person[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'Title', 'Company', 'Location'],
    colWidths: [18, 22, 25, 22, 18],
    wordWrap: true,
  });

  for (const p of people) {
    table.push([
      truncate(p.person_id, 16),
      truncate(p.full_name, 20),
      truncate(p.current_position_title, 23),
      truncate(p.current_position_company_name, 20),
      truncate(p.location, 16),
    ]);
  }

  return table.toString();
}

export function formatCompanyPeopleTable(people: CompanyPerson[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'Title', 'Founder', 'Departments'],
    colWidths: [18, 22, 25, 8, 30],
    wordWrap: true,
  });

  for (const p of people) {
    table.push([
      truncate(p.person_id, 16),
      truncate(p.full_name, 20),
      truncate(p.title, 23),
      p.is_founder ? 'Yes' : 'No',
      truncate(p.departments?.join(', '), 28),
    ]);
  }

  return table.toString();
}

export function formatCompanyListsTable(lists: CompanyList[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'Companies', 'Global', 'Updated'],
    colWidths: [40, 25, 12, 8, 25],
    wordWrap: true,
  });

  for (const l of lists) {
    table.push([
      l.id,
      truncate(l.name, 23),
      l.company_count.toString(),
      l.is_global ? 'Yes' : 'No',
      l.updated_at.split('T')[0] ?? '',
    ]);
  }

  return table.toString();
}

export function formatPeopleListsTable(lists: PeopleList[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'People', 'Global', 'Updated'],
    colWidths: [40, 25, 10, 8, 25],
    wordWrap: true,
  });

  for (const l of lists) {
    table.push([
      l.id,
      truncate(l.name, 23),
      l.people_count.toString(),
      l.is_global ? 'Yes' : 'No',
      l.updated_at.split('T')[0] ?? '',
    ]);
  }

  return table.toString();
}

export function formatSearchesTable(searches: SavedSearch[]): string {
  const table = new Table({
    head: ['ID', 'Name', 'Type', 'Count', 'New', 'Global'],
    colWidths: [10, 35, 12, 10, 8, 8],
    wordWrap: true,
  });

  for (const s of searches) {
    table.push([
      s.id.toString(),
      truncate(s.name, 33),
      s.product_type,
      s.full_count.toString(),
      s.new_count?.toString() ?? '-',
      s.is_global ? 'Yes' : 'No',
    ]);
  }

  return table.toString();
}

export function formatTalentSignalsTable(signals: TalentSignal[]): string {
  const table = new Table({
    head: ['Signal ID', 'Name', 'New Title', 'New Company', 'Score', 'Date'],
    colWidths: [16, 20, 20, 20, 8, 12],
    wordWrap: true,
  });

  for (const s of signals) {
    table.push([
      truncate(s.talent_signal_id, 14),
      truncate(s.full_name, 18),
      truncate(s.new_position_title, 18),
      truncate(s.new_position_company_name, 18),
      s.signal_score.toString(),
      s.signal_date,
    ]);
  }

  return table.toString();
}

export function formatInvestorInterestTable(signals: InvestorInterestSignal[]): string {
  const table = new Table({
    head: ['Signal ID', 'Type', 'Entity ID', 'Score', 'Date'],
    colWidths: [20, 10, 25, 8, 12],
    wordWrap: true,
  });

  for (const s of signals) {
    table.push([
      truncate(s.signal_id, 18),
      s.signal_type,
      truncate(s.entity_id, 23),
      s.signal_score.toString(),
      s.signal_date,
    ]);
  }

  return table.toString();
}

export function formatEntityMatchTable(matches: EntityMatch[]): string {
  const table = new Table({
    head: ['Source Name', 'Entity ID', 'Type', 'Context'],
    colWidths: [30, 30, 12, 12],
    wordWrap: true,
  });

  for (const m of matches) {
    table.push([
      truncate(m.source_name, 28),
      truncate(m.entity_id, 28),
      m.entity_type,
      m.context,
    ]);
  }

  return table.toString();
}

export function formatGenericTable(
  data: Record<string, unknown>[]
): string {
  if (data.length === 0) {
    return 'No results';
  }

  const firstItem = data[0];
  if (!firstItem) {
    return 'No results';
  }
  const keys = Object.keys(firstItem).slice(0, 6); // Limit columns

  const table = new Table({
    head: keys,
    wordWrap: true,
  });

  for (const row of data) {
    const values = keys.map((k) => {
      const v = row[k];
      if (v === null || v === undefined) return '';
      if (typeof v === 'object') return JSON.stringify(v).slice(0, 50);
      return String(v).slice(0, 50);
    });
    table.push(values);
  }

  return table.toString();
}
