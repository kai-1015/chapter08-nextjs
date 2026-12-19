// URLから受け取ったIDを検証し、数値に変換する
export function parseId(id: string): number | null {

    // 正の整数を表す文字列か確認する
    if (!/^[1-9]\d*$/.test(id)) {
        return null;
    }

    const numericId = Number(id);

    // PrismaのInt型で扱える範囲か確認する
    if (!Number.isSafeInteger(numericId) || numericId > 2147483647) {
        return null;
    }

    return numericId;
}