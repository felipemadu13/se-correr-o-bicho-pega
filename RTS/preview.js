import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader'],headless:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>{throw e})
 const code=(await build({stdin:{contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 window.show=async data=>{
 const model=(await new GLTFLoader().parseAsync(Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer,'')).scene
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true})
 renderer.setSize(1440,720);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 document.body.style.margin='0';document.body.appendChild(renderer.domElement)
 const cam=new T.OrthographicCamera(-2.37,2.37,1.185,-1.185,.1,100)
 cam.position.set(0,2.97,10);cam.lookAt(0,.93,0)
 const sun=new T.DirectionalLight(0xffe7bc,2.2);sun.position.set(-4,8,4);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002
 scene.add(sun,new T.HemisphereLight(0xfffafa,0xb5d5ed,1.83))
 const back=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshLambertMaterial({color:0x305962}))
 back.rotation.x=-Math.PI/2;back.receiveShadow=true;scene.add(back)
 for(let i=0;i<3;i++){
 const person=model.clone();person.rotation.y=[.64,-.15,-2.46][i];person.position.set((i-1)*1.47,.064,0)
 person.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 const disc=new T.Mesh(new T.CylinderGeometry(.55,.57,.066,56),new T.MeshLambertMaterial({color:0xe9ad47}))
 disc.position.set(person.position.x,.032,0);disc.receiveShadow=true;disc.castShadow=true
 scene.add(person,disc)
 }
 renderer.render(scene,cam)
 }`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
 await page.addScriptTag({content:code})
 await page.evaluate(data=>window.show(data),readFileSync('../Capanga.glb').toString('base64'))
 await page.locator('canvas').screenshot({path:'capanga.jpg',quality:95})
 await page.goto(pathToFileURL(process.cwd()+'/../Jogar.html').href)
 for(const a of ['pick','pick:4','start'])await page.locator('[data-do="'+a+'"]').first().click()
 for(const n of [5,3]){
  await page.evaluate(n=>{for(let i=0;i<n;i++)document.querySelector('[data-do="in"]').click()},n)
  await page.waitForTimeout(1300)
  await page.screenshot({path:n===5?'bairro.jpg':'zoom.jpg',quality:94})
 }
}finally{await browser.close()}
