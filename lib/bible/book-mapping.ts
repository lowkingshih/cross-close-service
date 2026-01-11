export interface BookMapping {
  fullName: string;
  shortName: string;
  code: string;
  number: number;
}

export const BIBLE_BOOKS: BookMapping[] = [
  // 舊約
  { fullName: "創世記", shortName: "創", code: "gen", number: 1 },
  { fullName: "出埃及記", shortName: "出", code: "exo", number: 2 },
  { fullName: "利未記", shortName: "利", code: "lev", number: 3 },
  { fullName: "民數記", shortName: "民", code: "num", number: 4 },
  { fullName: "申命記", shortName: "申", code: "deu", number: 5 },
  { fullName: "約書亞記", shortName: "書", code: "jos", number: 6 },
  { fullName: "士師記", shortName: "士", code: "jdg", number: 7 },
  { fullName: "路得記", shortName: "得", code: "rut", number: 8 },
  { fullName: "撒母耳記上", shortName: "撒上", code: "1sa", number: 9 },
  { fullName: "撒母耳記下", shortName: "撒下", code: "2sa", number: 10 },
  { fullName: "列王紀上", shortName: "王上", code: "1ki", number: 11 },
  { fullName: "列王紀下", shortName: "王下", code: "2ki", number: 12 },
  { fullName: "歷代志上", shortName: "代上", code: "1ch", number: 13 },
  { fullName: "歷代志下", shortName: "代下", code: "2ch", number: 14 },
  { fullName: "以斯拉記", shortName: "拉", code: "ezr", number: 15 },
  { fullName: "尼希米記", shortName: "尼", code: "neh", number: 16 },
  { fullName: "以斯帖記", shortName: "斯", code: "est", number: 17 },
  { fullName: "約伯記", shortName: "伯", code: "job", number: 18 },
  { fullName: "詩篇", shortName: "詩", code: "psa", number: 19 },
  { fullName: "箴言", shortName: "箴", code: "pro", number: 20 },
  { fullName: "傳道書", shortName: "傳", code: "ecc", number: 21 },
  { fullName: "雅歌", shortName: "歌", code: "sng", number: 22 },
  { fullName: "以賽亞書", shortName: "賽", code: "isa", number: 23 },
  { fullName: "耶利米書", shortName: "耶", code: "jer", number: 24 },
  { fullName: "耶利米哀歌", shortName: "哀", code: "lam", number: 25 },
  { fullName: "以西結書", shortName: "結", code: "eze", number: 26 },
  { fullName: "但以理書", shortName: "但", code: "dan", number: 27 },
  { fullName: "何西阿書", shortName: "何", code: "hos", number: 28 },
  { fullName: "約珥書", shortName: "珥", code: "joe", number: 29 },
  { fullName: "阿摩司書", shortName: "摩", code: "amo", number: 30 },
  { fullName: "俄巴底亞書", shortName: "俄", code: "oba", number: 31 },
  { fullName: "約拿書", shortName: "拿", code: "jon", number: 32 },
  { fullName: "彌迦書", shortName: "彌", code: "mic", number: 33 },
  { fullName: "那鴻書", shortName: "鴻", code: "nah", number: 34 },
  { fullName: "哈巴谷書", shortName: "哈", code: "hab", number: 35 },
  { fullName: "西番雅書", shortName: "番", code: "zep", number: 36 },
  { fullName: "哈該書", shortName: "該", code: "hag", number: 37 },
  { fullName: "撒迦利亞書", shortName: "亞", code: "zec", number: 38 },
  { fullName: "瑪拉基書", shortName: "瑪", code: "mal", number: 39 },
  // 新約
  { fullName: "馬太福音", shortName: "太", code: "mat", number: 40 },
  { fullName: "馬可福音", shortName: "可", code: "mar", number: 41 },
  { fullName: "路加福音", shortName: "路", code: "luk", number: 42 },
  { fullName: "約翰福音", shortName: "約", code: "joh", number: 43 },
  { fullName: "使徒行傳", shortName: "徒", code: "act", number: 44 },
  { fullName: "羅馬書", shortName: "羅", code: "rom", number: 45 },
  { fullName: "哥林多前書", shortName: "林前", code: "1co", number: 46 },
  { fullName: "哥林多後書", shortName: "林後", code: "2co", number: 47 },
  { fullName: "加拉太書", shortName: "加", code: "gal", number: 48 },
  { fullName: "以弗所書", shortName: "弗", code: "eph", number: 49 },
  { fullName: "腓立比書", shortName: "腓", code: "phl", number: 50 },
  { fullName: "歌羅西書", shortName: "西", code: "col", number: 51 },
  { fullName: "帖撒羅尼迦前書", shortName: "帖前", code: "1th", number: 52 },
  { fullName: "帖撒羅尼迦後書", shortName: "帖後", code: "2th", number: 53 },
  { fullName: "提摩太前書", shortName: "提前", code: "1ti", number: 54 },
  { fullName: "提摩太後書", shortName: "提後", code: "2ti", number: 55 },
  { fullName: "提多書", shortName: "多", code: "tit", number: 56 },
  { fullName: "腓利門書", shortName: "門", code: "phm", number: 57 },
  { fullName: "希伯來書", shortName: "來", code: "heb", number: 58 },
  { fullName: "雅各書", shortName: "雅", code: "jas", number: 59 },
  { fullName: "彼得前書", shortName: "彼前", code: "1pe", number: 60 },
  { fullName: "彼得後書", shortName: "彼後", code: "2pe", number: 61 },
  { fullName: "約翰一書", shortName: "約壹", code: "1jn", number: 62 },
  { fullName: "約翰二書", shortName: "約貳", code: "2jn", number: 63 },
  { fullName: "約翰三書", shortName: "約參", code: "3jn", number: 64 },
  { fullName: "猶大書", shortName: "猶", code: "jud", number: 65 },
  { fullName: "啟示錄", shortName: "啟", code: "rev", number: 66 },
];

export function findBook(input: string): BookMapping | undefined {
  const normalized = input.trim();
  return BIBLE_BOOKS.find(
    (book) =>
      book.fullName === normalized ||
      book.shortName === normalized ||
      book.fullName.startsWith(normalized)
  );
}
