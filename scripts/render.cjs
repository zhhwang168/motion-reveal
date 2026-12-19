// Node 18+, FFmpeg with libx264. No npm dependencies.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {parseArgs}=require('node:util')
const options=Object.fromEntries(['mask','out','size','fps','seconds','dot','seed','speed','challenge','font','idea','ending'].map(k=>[k,{type:'string'}]))
options.list={type:'boolean'}
options.palette={type:'string'}
const {values:a}=parseArgs({options})
const palettes={
 aurora:['10183F','344999','147E94','47D8BA','CEF7CC','8961CA','EE8AC5','6CC8FC'],
 sunset:['371845','713B76','AD4679','F16A69','FF9964','FFD685','FFF0B6','765196'],
 ocean:['071D49','103D72','0B5B8E','168EAB','29B6C5','55DFC6','B3F1DF','ECFFF6'],
 candy:['34274E','67448D','AF67CB','ED7EAD','FFAB85','FFDF81','69D4C7','FFF1CF']
}
const color=a.palette&&a.palette!=='classic'
if(color&&!Object.hasOwn(palettes,a.palette))throw Error('Choose classic, aurora, sunset, ocean or candy')
const lut=color?Buffer.from(palettes[a.palette].join(''),'hex'):null
const ideas=require('../assets/ideas.json')
if(a.list){
 console.log('Palettes: classic, '+Object.keys(palettes).join(', '))
 for(const v of ideas)console.log(v.id,v.name,v.mask,(a.challenge==='en'?v.en:v.zh).join(' / '))
 process.exit(0)
}
if(a.idea||a.ending)a.challenge??='zh'
const idea=ideas.find(v=>v.id===(a.idea||'pause'))
if(!idea)throw Error('Unknown idea. Run --list')
if(a.challenge&&!['zh','en'].includes(a.challenge))throw Error('Use --challenge zh or en')
if(!a.mask&&!['pause','reverse','denial','count'].includes(idea.id))throw Error('Provide --mask for '+idea.mask)
const titles=a.challenge?idea[a.challenge].slice():null
if(a.ending){
 if(!['pause','screenshot'].includes(a.ending))throw Error('Choose pause or screenshot')
 titles[2]=a.challenge==='zh'?(a.ending==='pause'?'暂停确认一下？':'截图给我看看？'):(a.ending==='pause'?'Pause to check.':'Send me a screenshot.')
}
const src=path.resolve(a.mask||path.join(__dirname,'../assets/hop.mkv'))
if(!a.out)throw Error('Specify --out name.mp4')
const out=path.resolve(a.out)
const [width,height]=(a.size||'1080x1920').split('x').map(Number)
const fps=Number(a.fps||60),dot=Number(a.dot||(color?4:3)),speed=Number(a.speed||1)
const total=Math.round(fps*Number(a.seconds||(titles?8:6)))
const W=width/dot,H=height/dot,N=W*H
const travel=titles&&!a.speed?Math.ceil(total/W)*W:total*speed
if(![width,height,W,H,dot,fps,total,speed].every(v=>Number.isSafeInteger(v)&&v>0)||W%2||H%2||speed>=W||fps>120||total>3600||N>9000000)throw Error('Use even grid dimensions, positive integers and a short duration')
if(!/\.mp4$/i.test(out)||fs.existsSync(out)||!fs.statSync(src).isFile())throw Error('Use a local mask file and a new MP4 path')
let seed=Number(a.seed??2026)>>>0
function field(){
 const b=Buffer.alloc(N)
 for(let i=0;i<N;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  b[i]=color?seed>>>29:(seed>>>31?204:56)
 }
 return b
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'motion-reveal-'))
const masks=path.join(dir,'m.gray'),raw=path.join(dir,'noise.yuv')
const ff=(...args)=>execFileSync('ffmpeg',['-nostdin','-v','error','-n',...args],{stdio:'inherit',cwd:dir})
const overlays=[]
const top=titles?2*Math.round(H*.09):0
if(titles){
 const font=a.font||path.join(process.env.WINDIR||'C:/Windows','Fonts',a.challenge==='zh'?'msyhbd.ttc':'arialbd.ttf')
 if(!fs.existsSync(font))throw Error('Pass --font with a local font supporting this language')
 const fontPath=path.resolve(font).replaceAll('\\','/').replace(':','\\:')
 if(fontPath.includes("'"))throw Error('Choose a font path without apostrophes')
 const bar=top*dot,unit=Math.round(Math.min(width,bar*3))
 const cut=[0,Math.round(total*.375),Math.round(total*.75),total]
  overlays.push('drawbox=x=0:y=0:w=iw:h='+bar+':color=0x'+(color?palettes[a.palette][0]:'10292E')+':t=fill')
 for(let i=0;i<3;i++){
  const when=":enable='between(n,"+cut[i]+','+(cut[i+1]-1)+")'"
  const size=Math.round(unit*(a.challenge==='zh'?.079:.062))
  overlays.push("drawtext=fontfile='"+fontPath+"':text='"+titles[i]+"':fontsize="+size+":fontcolor=0xFFF9EA:x=(w-tw)/2:y="+Math.round(bar*.54)+"-th/2"+when)
  const w=Math.round(unit*.072),y=Math.round(bar*.81)
  const box='drawbox=x='+Math.round(width/2+(i-1)*w*1.26-w/2)+':y='+y+':w='+w+':h='+Math.max(3,Math.round(unit*.008))+':t=fill:color='
  overlays.push(box+'0x426067',box+'0xFFCA61'+when)
 }
}
try{
 const still=/\.(png|jpe?g|bmp|webp)$/i.test(src)
 const input=still?['-loop','1','-framerate',String(fps)]:['-stream_loop','-1']
 const filter='fps='+fps+',scale='+W+':'+(H-top)+':force_original_aspect_ratio=decrease:flags=neighbor,pad='+W+':'+H+':(ow-iw)/2:(oh-ih+'+top+')/2:black,format=gray'
 ff(...input,'-i',src,'-vf',filter,'-frames:v',String(total),'-f','rawvideo',masks)
 if(fs.statSync(masks).size!==N*total)throw Error('Incomplete mask sequence')
 const bg=field(),fill=field(),edge=field(),mask=Buffer.alloc(N)
 const rgb=color?Buffer.alloc(N*3):null
 const u=Buffer.alloc(N/4,136),v=Buffer.alloc(N/4,116)
 const m=fs.openSync(masks,'r'),f=fs.openSync(raw,'wx')
 let active=0,peak=0
 try{
  for(let t=0;t<total;t++){
   if(fs.readSync(m,mask)!==N)throw Error('Short mask read')
   const frame=Buffer.from(bg),shift=Math.floor(t*travel/total)%W
   let count=0
   for(let j=0;j<N;j++){
    if(mask[j]<64)continue
    const x=j%W,row=j-x
    frame[j]=mask[j]>=192?fill[row+(x+W-shift)%W]:edge[row+(x+shift)%W]
    count++
   }
   if(count)active++
   peak=Math.max(peak,count/N)
   if(color){
    for(let j=0;j<N;j++){
     const k=frame[j]*3
     rgb[j*3]=lut[k];rgb[j*3+1]=lut[k+1];rgb[j*3+2]=lut[k+2]
    }
    fs.writeSync(f,rgb)
   }else{fs.writeSync(f,frame);fs.writeSync(f,u);fs.writeSync(f,v)}
  }
 }finally{fs.closeSync(f);fs.closeSync(m)}
 if(!active)throw Error('Empty mask. Use a light subject on black.')
 if(peak>.9)console.warn('Most of the frame is active. Check mask polarity.')
 ff('-f','rawvideo','-pix_fmt',color?'rgb24':'yuv420p','-s',W+'x'+H,'-framerate',String(fps),'-i',raw,
 '-vf',['scale='+width+':'+height+':flags=neighbor','format=yuv420p',...overlays].join(','),'-c:v','libx264','-preset','veryfast','-qp','5',
 '-x264-params','no-deblock=1:ipratio=1:pbratio=1','-movflags','+faststart',out)
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,nb_frames,r_frame_rate','-of','json',out])).streams[0]
 if(info.width!==width||info.height!==height||Number(info.nb_frames)!==total||info.r_frame_rate!==fps+'/1')throw Error('Video properties mismatch')
 console.log({out,...info,active,peak,textureSeamless:travel%W===0})
}finally{
 for(const p of [masks,raw])if(fs.existsSync(p))fs.unlinkSync(p)
 fs.rmdirSync(dir)
}
