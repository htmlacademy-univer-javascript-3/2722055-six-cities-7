type OfferRouteId = number | string;

export const ROUTES = {
  main: {
    mask: '/',
    create: () => '/',
  },
  login: {
    mask: '/login',
    create: () => '/login',
  },
  offer: {
    mask: '/offer/:id',
    create: (id: OfferRouteId) => `/offer/${id}`,
  },
  favorites: {
    mask: '/favorites',
    create: () => '/favorites',
  },
  notFound: {
    mask: '/404',
    create: () => '/404',
  },
} as const;
