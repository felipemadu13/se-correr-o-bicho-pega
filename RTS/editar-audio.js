// Recortes, filtros e ajuste de nível das duas gravações originais do projeto.
// Opcional. Os clipes prontos já estão em Trilha/Estudio.
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
const path='../Trilha/Estudio/'
mkdirSync(path,{recursive:true})
const a='Avenida-de-Maio',n='Depois-da-Meia-Noite'
const cuts=[
 // arquivo, início e duração do recorte, filtros, duração da saída e cauda
 ['click',n,.881,.085,'highpass=f=1550,highpass=f=900',.085,.037],
 ['ball',n,5.656,.203,'highpass=f=330,highpass=f=225',.203,.1],
 ['stripe',n,6.537,.31,'highpass=f=330,highpass=f=290',.31,.09],
 ['hire',n,1.768,.48,'highpass=f=180',.48,.15],
 ['coin',n,2.957,.206,'highpass=f=2350,treble=g=3',.206,.075],
 ['move',a,.5,.78,'highpass=f=600,lowpass=f=3100,asetrate=39000,aresample=48000',.96,.15],
 ['hit',a,3.005,.32,'lowpass=f=1650,asetrate=36000,aresample=48000',.425,.29],
 ['settle',n,.005,.39,'lowpass=f=470',.39,.22],
 ['roll',a,1.15,4.915,'highpass=f=1300,lowpass=f=6100,asetrate=40000,aresample=48000',5.895,.28],
 ['estudio',a,0,6.85,'lowpass=f=750,asetrate=36000,aresample=48000',9.13,.048],
 ['virada',a,68.5,13.69,'highpass=f=70,lowpass=f=10900',13.69,.64]
]
for(const [key,file,start,duration,eq,length,fade] of cuts){
 const params=['-hide_banner','-ss',String(start),'-t',String(duration),'-i','../Trilha/'+file+'.wav']
 const edit=eq+',atrim=duration='+length+',afade=t=in:d=0.003,afade=t=out:st='+(length-fade)+':d='+fade
 // Leitura do pico no stderr do FFmpeg.
 const stats=spawnSync('ffmpeg',[...params,'-af',edit+',volumedetect','-f','null','-'],{encoding:'utf8',windowsHide:true})
 const peak=Number(stats.stderr.match(/max_volume: ([-0-9.]+) dB/)[1])
 execFileSync('ffmpeg',['-v','error','-y',...params,'-af',edit+',volume='+(-2-peak)+'dB','-codec:a','libmp3lame','-q:a','2',path+key+'.mp3'],{windowsHide:true})
}

