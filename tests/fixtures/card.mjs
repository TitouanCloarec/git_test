// A TCGdex card response, shaped like api.tcgdex.net/v2/en/cards/{id}.
export function cardFixture({ id = 'swsh3-20', name = 'Charizard V', trend = 40, scale = 1 } = {}) {
  const [setId, localId] = [id.slice(0, id.lastIndexOf('-')), id.slice(id.lastIndexOf('-') + 1)];
  const r = (v) => Math.round(v * scale * 100) / 100;
  return {
    category: 'Pokemon',
    id,
    illustrator: 'Test Artist',
    image: `https://assets.tcgdex.net/en/swsh/${setId}/${localId}`,
    localId,
    name,
    rarity: 'Holo Rare V',
    set: {
      cardCount: { official: 189, total: 201 },
      id: setId,
      logo: `https://assets.tcgdex.net/en/swsh/${setId}/logo`,
      name: 'Darkness Ablaze',
      symbol: `https://assets.tcgdex.net/univ/swsh/${setId}/symbol`,
    },
    variants: { firstEdition: false, holo: true, normal: false, reverse: false, wPromo: false },
    pricing: {
      cardmarket: {
        updated: '2026-12-20T02:00:00.000Z', unit: 'EUR', idProduct: 498765,
        avg: r(trend * 0.95), low: r(trend * 0.7), trend: r(trend), avg1: r(trend * 1.02), avg7: r(trend * 0.97), avg30: r(trend * 0.85),
        'avg-holo': 0, 'low-holo': 0, 'trend-holo': 0, 'avg1-holo': 0, 'avg7-holo': 0, 'avg30-holo': 0,
      },
      tcgplayer: {
        unit: 'USD', updated: '2026-12-20T10:00:00.000Z',
        holofoil: { productId: 222456, lowPrice: r(trend * 0.9), midPrice: r(trend * 1.2), highPrice: r(trend * 3), marketPrice: r(trend * 1.1), directLowPrice: null },
      },
    },
    updated: '2026-11-02T18:30:00+01:00',
  };
}
