// Datos del negocio y de la página de inicio. Editá acá teléfono, dirección y productos destacados.
export const site = {
  url: 'https://battimuebles.pages.dev',
  whatsapp: '5491150209509',
  whatsappLabel: '+54 9 11 5020-9509',
  whatsappDefault: '¡Hola, BATTI! Quiero hacer una consulta.',
  instagram: 'https://www.instagram.com/battimuebles/',
  instagramLabel: '@battimuebles',
  address: 'Colectora Oeste Km 67',
  city: 'Luján, Buenos Aires',
  // Lo que se busca en Google Maps para el mapa y el botón "Cómo llegar"
  mapQuery: 'Estilo Campo Lujan Muebles A Medida, Luján',
};

export const categoryOrder = ['Mesas', 'Sillas y banquetas', 'Bahiuts y cómodas', 'Racks para TV', 'Muebles de cocina', 'Alacenas y bajo mesadas', 'Islas de cocina', 'Roperos y vestidores', 'Dormitorio', 'Muebles de decoración', 'Yute y mimbre'];

// Mensajes de la barra animada de arriba: [ícono, texto, link]
export const promoBar = [
  ['card', 'Cuotas sin interés con tarjeta', '/envios-y-pagos/'],
  ['truck', 'Envío gratis · consultá condiciones', '/envios-y-pagos/'],
  ['hammer', 'Fabricación propia en Luján', '/quienes-somos/'],
  ['truck', 'Envíos a todo el país', '/envios-y-pagos/'],
  ['ruler', 'Hacemos tu mueble a medida', '/muebles-a-medida/'],
  ['card', 'Pagá con transferencia, efectivo o tarjeta', '/envios-y-pagos/'],
  ['pin', 'Retiro en el local · Colectora Oeste Km 67', '/contacto/'],
  ['message', 'Consultanos por WhatsApp', 'whatsapp'],
];

export const home = {
  // Fotos que van rotando en el banner principal (slug del producto)
  heroSlides: ['isla-campera-1-40', 'rack-flotante', 'bahiut-americano', 'comoda-chifo', 'mesa-redonda-gervasoni'],
  heroImage: 'fotos/isla-campera-1-40.jpg',
  heroCaption: 'Isla Campera 1,40',
  customImage: 'fotos/bahiut-americano.jpg',
  aboutImage: 'fotos/rack-flotante.jpg',
  // Las 4 tarjetas de categorías (slug = foto que se muestra)
  categoryCards: [
    { name: 'Mesas', desc: 'El punto de encuentro', slug: 'mesa-maciza-2x1' },
    { name: 'Sillas y banquetas', desc: 'Diseño para acompañarte', slug: 'silla-bali' },
    { name: 'Bahiuts y cómodas', desc: 'Orden con personalidad', slug: 'comoda-chifo' },
    { name: 'Racks para TV', desc: 'Tu living, tu estilo', slug: 'rack-flotante' },
  ],
  featured: ['mesa-maciza-2x1', 'mesa-redonda-gervasoni', 'silla-bali', 'bahiut-babilonia'],
  novelties: ['mesa-redonda-varillada', 'silla-establo', 'isla-rubi', 'silla-yute-2'],
};
