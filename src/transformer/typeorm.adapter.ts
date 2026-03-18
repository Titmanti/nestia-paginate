import { SelectQueryBuilder, ObjectLiteral, Repository, Brackets } from "typeorm";
import type { INestiaPaginateQuery, INestiaPaginatedResponse } from "../interfaces";

export class NestiaPaginateAdapter {
  static async paginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    query: INestiaPaginateQuery,
    alias?: string
  ): Promise<INestiaPaginatedResponse<T>> {
    const targetAlias = alias || repository.metadata.name.toLowerCase();
    const builder = repository.createQueryBuilder(targetAlias);

    return this.paginateBuilder(builder, query);
  }

  static async paginateBuilder<T extends ObjectLiteral>(
    builder: SelectQueryBuilder<T>,
    query: INestiaPaginateQuery
  ): Promise<INestiaPaginatedResponse<T>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    if (query.filter) {
      this.applyFilters(builder, query.filter);
    }

    if (query.sortBy) {
      this.applySorting(builder, query.sortBy);
    }

    if (query.search && query.searchBy) {
      this.applySearch(builder, query.search, query.searchBy);
    }

    if (query.withDeleted) {
        builder.withDeleted();
    }

    const [data, totalItems] = await builder
      .take(limit)
      .skip((page - 1) * limit)
      .getManyAndCount();

    return {
      data,
      meta: {
        totalItems,
        itemCount: data.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
      },
      links: {
        first: `${query.path}?page=1`,
        last: `${query.path}?page=${Math.ceil(totalItems / limit)}`,
      }
    };
  }

  private static applyFilters<T extends ObjectLiteral>(
    builder: SelectQueryBuilder<T>,
    filter: Record<string, any>
  ) {
    Object.entries(filter).forEach(([key, value]) => {
      if (value === null || value === undefined) return;

      const safeParamName = key.replace(/\./g, '_');

      if (key.includes('.')) {
        const parts = key.split('.');
        const column = parts.pop();
        let currentAlias = builder.alias;

        parts.forEach((relation) => {
          const parentAlias = currentAlias;
          currentAlias = `${parentAlias}_${relation}`;
          const hasJoin = builder.expressionMap.joinAttributes.some(j => j.alias.name === currentAlias);
          if (!hasJoin) builder.leftJoin(`${parentAlias}.${relation}`, currentAlias);
        });

        this.addWhereCondition(builder, `${currentAlias}.${column}`, safeParamName, value);
      } else {
        this.addWhereCondition(builder, `${builder.alias}.${key}`, safeParamName, value);
      }
    });
  }

  private static applySorting<T extends ObjectLiteral>(builder: SelectQueryBuilder<T>, sortBy: string[]) {
    sortBy.forEach((sort) => {
      const [column, order] = sort.split(':');
      const alias = column.includes('.') ? column : `${builder.alias}.${column}`;
      builder.addOrderBy(alias, (order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC') as any);
    });
  }

private static applySearch<T extends ObjectLiteral>(
    builder: SelectQueryBuilder<T>,
    search: string,
    searchBy: string[]
  ) {
    builder.andWhere(new Brackets((qb) => {
      searchBy.forEach((column, index) => {
        const param = `search_${index}`;
        const fullColumnName = column.includes('.') ? column : `${builder.alias}.${column}`;
        const condition = `LOWER(${fullColumnName}) LIKE LOWER(:${param})`;

        if (index === 0) {
          qb.where(condition, { [param]: `%${search}%` });
        } else {
          qb.orWhere(condition, { [param]: `%${search}%` });
        }
      });
    }));
  }

  private static addWhereCondition(builder: SelectQueryBuilder<any>, fullColumnName: string, paramName: string, value: any) {
    if (Array.isArray(value)) {
      builder.andWhere(`${fullColumnName} IN (:...${paramName})`, { [paramName]: value });
    } else {
      builder.andWhere(`${fullColumnName} = :${paramName}`, { [paramName]: value });
    }
  }
}
