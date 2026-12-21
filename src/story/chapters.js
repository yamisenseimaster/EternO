const entries = [
  ['amor','AMOR','Amor Especial','Natalia, hace un mes empezamos a decir «nosotros». Todavía sonrío cada vez que lo digo.','#fbe8eb','#fbd4de','#e9a3b6','#fff1ea','#f7bccd','#ffe4e9','#552139'],
  ['dedicacion','DEDICACIÓN','Cada Momento','De este primer mes me guardo lo chiquito: una risa tuya, un mensaje y esas ganas de volver a verte.','#fbefe2','#a02f42','#530f24','#ffead3','#d1ab87','#f1d9b8','#ffffff'],
  ['tiempo','TIEMPO','Nuestro Sol','Un mes con vos y ya tengo una parte favorita del día: esa en la que aparecés.','#fff1d2','#f5c86e','#d8973f','#fff1c9','#f3b88d','#ffe1a0','#ffffff'],
  ['siempre','SIEMPRE','La Melodía','Hoy te dedico «Sabes». Cuando vuelva a sonar, quiero acordarme de nosotros así, estrenando nuestro primer mes.','#eee8fc','#c7b7e6','#9181b8','#f4eafa','#ac91ca','#d7c6e9','#ffffff'],
  ['juntos','JUNTOS','Celebración','Feliz primer mes, mi amor. Si pudiera volver a ese primer día, volvería a elegirte a vos.','#fff0e6','#ffb18c','#e47766','#ffd0af','#f49888','#ffd5be','#ffffff'],
]
export const chapters = entries.map(([id,word,title,message,outer,light,dark,type,cloud,cloudLight,ink],index)=>({
  id,word,title,message,outer,light,dark,type,cloud,cloudLight,ink,
  label:`Dedicatoria 0${index+1} • ${title}`,
  model:new URL(`../assets/dedications/${id}.glb`,import.meta.url).href,
  portrait:new URL(`../assets/dedications/${id}.webp`,import.meta.url).href,
}))
