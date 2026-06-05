import * as PrismNamespace from 'prismjs';

const Prism = (PrismNamespace as any).default || PrismNamespace;

if (typeof window !== 'undefined') {
  (window as any).Prism = Prism;
}

if (typeof globalThis !== 'undefined') {
  (globalThis as any).Prism = Prism;
}

export default Prism;
