/** Currency symbol chosen in Settings (display only; amounts are as entered). */
export const CURRENCIES = ['$', '€', '£', '¥', 'C$', 'A$'];
export const currency = () => localStorage.getItem('currency') ?? '$';
export const money = (n: number) => `${currency()}${n}`;
