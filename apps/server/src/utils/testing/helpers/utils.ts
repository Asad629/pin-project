const getRandomName = (base: string) =>
  `${base}-${Math.random().toString(36).substring(7)}`;

export { getRandomName };
