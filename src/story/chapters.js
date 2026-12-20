const entries = [
  ['amor','AMOR','Amor Especial','Guarda cada recuerdo y palabra sincera para la persona que hace latir tu corazón.','#fbe8eb','#fbd4de','#e9a3b6','#fff1ea','#f7bccd','#ffe4e9','#552139'],
  ['dedicacion','DEDICACIÓN','Cada Momento','Un espacio con el corazón para celebrar el amor en cada pequeño detalle.','#fbefe2','#a02f42','#530f24','#ffead3','#d1ab87','#f1d9b8','#ffffff'],
  ['tiempo','TIEMPO','Nuestro Sol','Celebrando cada día, cada sonrisa y cada instante lleno de alegría a tu lado.','#fff1d2','#f5c86e','#d8973f','#fff1c9','#f3b88d','#ffe1a0','#ffffff'],
  ['siempre','SIEMPRE','La Melodía','Nuestra música, nuestros momentos y un amor que resuena para siempre.','#eee8fc','#c7b7e6','#9181b8','#f4eafa','#ac91ca','#d7c6e9','#ffffff'],
  ['juntos','JUNTOS','Celebración','Cada día juntos es una fiesta para el corazón y una promesa de felicidad.','#fff0e6','#ffb18c','#e47766','#ffd0af','#f49888','#ffd5be','#ffffff'],
]
export const chapters = entries.map(([id,word,title,message,outer,light,dark,type,cloud,cloudLight,ink],index)=>({
  id,word,title,message,outer,light,dark,type,cloud,cloudLight,ink,
  label:`Dedicatoria 0${index+1} • ${title}`,
  model:new URL(`../assets/dedications/${id}.glb`,import.meta.url).href,
  portrait:new URL(`../assets/dedications/${id}.webp`,import.meta.url).href,
}))
