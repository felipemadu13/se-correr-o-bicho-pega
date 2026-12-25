import {bosses} from './cards.js'
import {buildActor} from './Nelsinho/ator.js'

// Ficha visual. Paleta, proporções do corpo, largura do rosto e do maxilar,
// comprimento e largura do nariz, idade aparente e altura do penteado.
const fichas=[
 [0xbc714a,0x261615,0xead0a5,0x67172a,0x34272a,1,1,1,1,1,1,1,1.23],
 [0x88462b,0xb9a89b,0x156146,0xf2ca67,0x986238,1.035,1.04,1.02,1.03,.82,1.19,1.28,1.08],
 [0xc37849,0x1f1218,0x094d54,0xed4c24,0x493032,1.19,1.02,1.03,1.16,.81,1.04,.32,1.18],
 [0xdb885e,0xf6b54c,0xb31332,0xff6c55,0x781632,.921,1.037,1.056,.89,.63,.862,.08,1.28],
 [0xa34f2d,0x251417,0x8b2026,0xd44027,0x251a26,1.119,1.012,1.015,1.16,1.035,1.115,.74,1.535],
 [0xc2744f,0x85767c,0x2c2438,0x952442,0x281c31,1.025,1.025,1.08,1.041,.9,1.08,1.24,1.29],
 [0xad582f,0x301822,0xe2812d,0x672143,0x2d162d,.99,1.022,1.05,1.01,.714,1.07,.3,2.412],
 [0x964829,0xe2c6a2,0x8c1a22,0xe87746,0x8f5430,1.094,1.076,1.052,1.05,.765,1.245,.9,1.1],
 [0x70311f,0x251321,0x55145f,0xdb2277,0x34183e,.93,1.033,1.124,.937,.672,1.33,.12,1.625]
]
export const elenco=fichas.map(([skin,hair,coat,trim,pants,build,head,width,jaw,nose,bridge,age,top],i)=>({
 i,name:bosses[i][0],skin,hair,coat,trim,pants,build,head,width,jaw,nose,bridge,age,top,
 lady:[3,5,8].includes(i),paint:[3,6,8].includes(i),smiling:i===6||i===7,
 glasses:i===0||i===5,shirt:[1,2,4,6,7].includes(i)
}))
export const angles=[.085,.095,.086,-.124,.15,.103,.124,-.032,.061]
export const bicheiro=i=>buildActor(i?elenco[i]:null)

