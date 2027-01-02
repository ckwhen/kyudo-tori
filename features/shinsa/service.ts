import {
  sql, asc, inArray,
  eq, ne, lt, and, or, gte, desc, isNull
} from "drizzle-orm";
import { db } from "@/database";
import {
  shinsas, ranksShinsas, ranks,
  regions, prefectures, federations, kyudojos
} from '@/database/schema';
import type { ActionResponse } from "@/shared/utils/types";
import { safeDatabaseCall } from "@/shared/utils/error-handler";
import { getTodayInJapan } from '@/shared/utils/date';
import type {
  ShinsaRequest,
  ShinsaData,
  ShinsaMetaData,
  FilterOptionsGroupData
} from './types';

export async function getFilteredShinsas({
  offset,
  limit,
  ...filters
}: ShinsaRequest): Promise<ActionResponse<ShinsaData[], ShinsaMetaData>> {
  return safeDatabaseCall(async () => {
    const isHistory = filters.time === 'history';
    const today = getTodayInJapan();
    // 當天的審查與日期未定的審查都算即將舉辦
    const whereConditions = [
      isHistory
        ? lt(shinsas.startAt, today)
        : or(gte(shinsas.startAt, today), isNull(shinsas.startAt)),
    ];

    if (filters.prefectures && filters.prefectures.length > 0) {
      whereConditions.push(inArray(federations.prefectureCode, filters.prefectures));
    }

    if (filters.ranks && filters.ranks.length > 0) {
      whereConditions.push(
        sql`EXISTS (
          SELECT 1 FROM ${ranksShinsas}
          INNER JOIN ${ranks} ON ${ranksShinsas.rankId} = ${ranks.id}
          WHERE ${ranksShinsas.shinsaId} = ${shinsas.id}
            AND ${ranks.code} IN ${filters.ranks}
        )`
      );
    }

    if (filters.months && filters.months.length > 0) {
      const monthNumbers = filters.months.map(Number);
      whereConditions.push(
        sql`EXTRACT(MONTH FROM ${shinsas.startAt}) IN ${monthNumbers}`
      );
    }

    const baseQuery = db
      .select({
        shinsa: shinsas,
        federation: federations,
        kyudojo: kyudojos,
        region: regions,
        prefecture: prefectures,
      })
      .from(shinsas)
      .leftJoin(federations, eq(shinsas.federationId, federations.id))
      .leftJoin(regions, eq(federations.regionId, regions.id))
      .leftJoin(prefectures, eq(federations.prefectureCode, prefectures.code))
      .leftJoin(kyudojos, eq(shinsas.kyudojoId, kyudojos.id))
      .where(and(...whereConditions));

    const [ rows, countResult ] = await Promise.all([
      baseQuery
        .limit(limit)
        .offset(offset)
        .orderBy(
          isHistory ? desc(shinsas.startAt) : asc(shinsas.startAt),
          // 同一天的審查需要固定順序，否則跨頁可能重複或漏掉
          asc(federations.prefectureCode),
          asc(shinsas.name),
          asc(shinsas.id)
        ),
      db
        .select({ count: sql<number>`count(*)` })
        .from(shinsas)
        .leftJoin(federations, eq(shinsas.federationId, federations.id))
        .where(and(...whereConditions))
    ]);

    const total = countResult[0]?.count ? Number(countResult[0].count) : 0;

    // 頁碼超出範圍時也回傳實際總數，讓畫面能區分「沒有資料」和「頁碼太大」
    if (rows.length === 0) {
      return { data: [], meta: { total } };
    }

    const shinsaIds = rows.map((r) => r.shinsa.id);

    const allRanks = await db
      .select({
        shinsaId: ranksShinsas.shinsaId,
        rank: ranks,
      })
      .from(ranksShinsas)
      .innerJoin(ranks, eq(ranksShinsas.rankId, ranks.id))
      .where(sql`${ranksShinsas.shinsaId} IN ${shinsaIds}`);

    const data = rows.map(({ shinsa, region, prefecture, federation, kyudojo }) => {
      const extractedRanks = allRanks
        .filter((r) => r.shinsaId === shinsa.id)
        .map((r) => r.rank)
        .sort((a, b) => a.weight - b.weight);

      return {
        ...shinsa,
        kyudojo,
        ranks: extractedRanks,
        federation: federation ? {
          ...federation,
          region,
          prefecture,
        } : null,
      };
    });

    return {
      data,
      meta: { total }
    };
  });
}

export async function getShinsaById(id: string): Promise<ActionResponse<ShinsaData | null>> {
  return safeDatabaseCall(async () => {
    const [ row ] = await db
      .select({
        shinsa: shinsas,
        federation: federations,
        kyudojo: kyudojos,
        region: regions,
        prefecture: prefectures,
      })
      .from(shinsas)
      .leftJoin(federations, eq(shinsas.federationId, federations.id))
      .leftJoin(regions, eq(federations.regionId, regions.id))
      .leftJoin(prefectures, eq(federations.prefectureCode, prefectures.code))
      .leftJoin(kyudojos, eq(shinsas.kyudojoId, kyudojos.id))
      .where(eq(shinsas.id, id));

    if (!row) {
      return { data: null, meta: {} };
    }

    const shinsaRanks = await db
      .select({ rank: ranks })
      .from(ranksShinsas)
      .innerJoin(ranks, eq(ranksShinsas.rankId, ranks.id))
      .where(eq(ranksShinsas.shinsaId, id))
      .orderBy(asc(ranks.weight));

    const { shinsa, region, prefecture, federation, kyudojo } = row;

    return {
      data: {
        ...shinsa,
        kyudojo,
        ranks: shinsaRanks.map((r) => r.rank),
        federation: federation ? { ...federation, region, prefecture } : null,
      },
      meta: {}
    };
  });
}

export async function getFilterOptionsGroup(): Promise<ActionResponse<FilterOptionsGroupData>> {
  return safeDatabaseCall(async () => {
    const [ rawRegions, rawRanks ] = await Promise.all([
      db.query.regions.findMany({
        orderBy: [ asc(regions.weight) ],
        with: {
          prefectures: {
            columns: {
              code: true
            }
          }
        }
      }),
      db.select({ code: ranks.code })
        .from(ranks)
        .where(and(
          gte(ranks.weight, 0),
          lt(ranks.weight, 50),
          // 公告列的是受審入口，「級」已併入無指定，不提供篩選
          ne(ranks.code, 'kyo')
        ))
        .orderBy(asc(ranks.weight))
    ]);

    const extractedRegions = rawRegions.map((r) => ({
      code: r.code,
      prefectures: r.prefectures.map((p) => ({
        code: p.code
      }))
    }));

    return {
      data: {
        regions: extractedRegions,
        ranks: rawRanks
      },
      meta: {}
    };
  });
}

// 已有審查資料（含歷史資料）的都道府縣
export async function getCoveredPrefectures(): Promise<ActionResponse<string[]>> {
  return safeDatabaseCall(async () => {
    const rows = await db
      .selectDistinct({ code: prefectures.code })
      .from(shinsas)
      .innerJoin(federations, eq(shinsas.federationId, federations.id))
      .innerJoin(prefectures, eq(federations.prefectureCode, prefectures.code))
      .orderBy(asc(prefectures.code));

    return {
      data: rows.map((r) => r.code),
      meta: {}
    };
  });
}

export async function getLatestSyncAt(): Promise<ActionResponse<string | null>> {
  return safeDatabaseCall(async () => {
    const [ latestShinsa ] = await db
      .select({ updatedAt: shinsas.updatedAt })
      .from(shinsas)
      .orderBy(desc(shinsas.updatedAt))
      .limit(1);

    return {
      data: latestShinsa?.updatedAt ? latestShinsa.updatedAt.toISOString() : null,
      meta: {}
    };
  });
}
