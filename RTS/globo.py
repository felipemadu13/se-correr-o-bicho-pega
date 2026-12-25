"""Rode no Blender com --python globo.py ou no editor de texto do Blender.
Aponte PASTA para a pasta RTS se o script estiver em um bloco de texto."""
from pathlib import Path
from math import pi, sin, cos, sqrt
from mathutils import Vector
import bpy

PASTA = Path(globals().get('DESTINO') or Path(__file__).resolve().parent)
def construir():
    cena = bpy.data.scenes.new('TV Lagoa • Estúdio 87')
    colecao = bpy.data.collections.new('Globo de Maio')
    cena.collection.children.link(colecao)
    cores = {
       'Ouro':('FFBB54',.79,.22), 'Fio':('FFDC92',.65,.24),
       'Esmalte':('097878',.37,.2),'Petroleo':('082F3A',.5,.21),
       'Cereja':('E54825',.26,.21),'Marfim':('FFF0C1',.2,.26),
       'Luz':('FFE39A',.18,.21),'Latão':('B8702C',.76,.29)}
    materiais = {}
    for nome,(rgb,metal,rug) in cores.items():
        m = bpy.data.materials.new(nome)
        m.use_nodes = True
        bs = next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        cor = [((k/255+.055)/1.055)**2.4 for k in bytes.fromhex(rgb)]+[1]
        m.diffuse_color = cor
        bs.inputs['Base Color'].default_value = cor
        bs.inputs['Metallic'].default_value = metal
        bs.inputs['Roughness'].default_value = rug
        if nome=='Luz':
            bs.inputs['Emission Color'].default_value=cor
            bs.inputs['Emission Strength'].default_value=2
        materiais[nome] = m
    lotes={}
    def grade(linhas,material,grupo='Base',suave=True):
        v,f,s=lotes.setdefault((grupo,material),([],[],[]))
        anterior=None
        for linha in linhas:
            inicio=len(v);v.extend(linha)
            if anterior is not None:
                for i in range(len(linha)):
                    j=(i+1)%len(linha)
                    f.append((anterior+i,anterior+j,inicio+j,inicio+i))
                    s.append(suave)
            anterior=inicio
    def volta(centro,eixo,perfil,mat,grupo='Base',n=32,sy=1):
        a=Vector(eixo).normalized()
        u=(Vector((0,1,0)) if abs(a.x)>.6 else Vector((1,0,0)))
        w=a.cross(u).normalized();u=w.cross(a)
        grade([[Vector(centro)+a*h+r*(u*cos(i*2*pi/n)+w*sy*sin(i*2*pi/n)) for i in range(n)]
               for h,r in perfil],mat,grupo)
    X=(1,0,0);Z=(0,0,1);F=(0,-1,0)
    def disco(c,a,r,t,mat,grupo='Base',n=32,sy=1):
        h=t/2;b=min(.022,h*.5,r*.22)
        volta(c,a,[(-h,.0001),(-h,r-b),(-h+.4*b,r-.2*b),(-h+b,r),
              (h-b,r),(h-.4*b,r-.2*b),(h,r-b),(h,.0001)],mat,grupo,n,sy)
    def tubo(pontos,r,mat,grupo='Base',n=8,fechado=False):
        path=[Vector(p) for p in pontos];rows=[]
        for i,p in enumerate(path):
            t=(path[(i+1)%len(path) if fechado else min(len(path)-1,i+1)]-path[i-1 if fechado else max(i-1,0)]).normalized()
            if not i: u=t.orthogonal().normalized()
            if fechado: u=Vector((1,0,0)) if abs(t.x)<1e-5 and all(abs(x.x-path[0].x)<.0001 for x in path) else Vector((0,1,0))
            w=t.cross(u).normalized();u=w.cross(t)
            rows.append([p+r*(u*cos(2*pi*j/n)+w*sin(2*pi*j/n)) for j in range(n)])
        grade(rows+rows[:int(fechado)],mat,grupo)
    # Base laqueada, frisos, janela de lâmpadas e uma estrela em relevo
    for z,r,h,mat in [(-1.62,1.54,.12,'Petroleo'),(-1.55,1.56,.055,'Ouro'),(-1.43,1.5,.2,'Esmalte'),
                      (-1.321,1.51,.036,'Fio'),(-1.28,1.46,.06,'Petroleo'),(-1.25,1.4,.014,'Latão')]:
        disco((0,0,z),Z,r,h,mat,n=80,sy=.57)
    for i in range(-8,9):
        if i==0:continue
        a=i*.151
        disco((1.505*sin(a),-.859*cos(a),-1.43),(.57*sin(a),-cos(a),0),.031,.028,'Luz',n=10)
    for y,r,h,m in [(-.862,.188,.035,'Ouro'),(-.89,.157,.028,'Petroleo'),(-.91,.13,.016,'Cereja')]:
        disco((0,y,-1.43),F,r,h,m)
    grade([[(r*sin(pi*j/5)*(1 if j%2==0 else .46),-.93,-1.43+r*cos(pi*j/5)*(1 if j%2==0 else .46)) for j in range(10)] for r in [.113,.0001]],'Marfim')
    for d in [-1,1]:
        x=d*1.17
        for z,r,h,m in [(-1.22,.202,.09,'Ouro'),(-1.14,.147,.09,'Petroleo'),(-1.08,.163,.046,'Fio'),(-.21,.109,.05,'Ouro')]:
            disco((x,0,z),Z,r,h,m)
        volta((x,0,0),Z,[(-1.1,.139),(-1.04,.14),(-.98,.114),(-.26,.076),(-.19,.107),(0,.1)],'Esmalte')
        for j in [-1,1]:
            tubo([(x,j*.348,-1.24),(x,j*.245,-1.06),(x,0,-.56)],.033,'Ouro')
        tubo([(x,-.119,-1.03),(x,-.079,-.24)],.015,'Ouro')
        for a,r,h,m in [(1.12,.062,.34,'Latão'),(1.17,.166,.15,'Ouro'),(1.25,.124,.04,'Petroleo'),(1.29,.077,.06,'Fio')]:
            disco((a*d,0,0),X,r,h,m)
        disco((.993*d,0,0),X,.21,.079,'Ouro','Tambor')
        disco((.955*d,0,0),X,.16,.09,'Petroleo','Tambor')
    # Os polos estão no eixo da manivela. Os aros, rebites e meridianos giram juntos.
    for j in range(18):
        a=j*pi/9
        tubo([(cos(t),sin(t)*cos(a),sin(t)*sin(a)) for t in [k*pi/32 for k in range(33)]],
             .018 if j%3==0 else .010,'Ouro' if j%3==0 else 'Fio','Tambor')
    for x in [-.89,-.7,-.48,-.27,0,.27,.48,.7,.89]:
        r=sqrt(1-x*x)+.005
        grosso=abs(x)==.48
        tubo([(x,r*cos(i*pi/32),r*sin(i*pi/32)) for i in range(64)],.024 if grosso else .011,'Ouro','Tambor',8,True)
        if grosso:
            for k in range(9):
                a=k*pi*2/9
                disco((x,(r+.02)*cos(a),(r+.02)*sin(a)),(0,cos(a),sin(a)),.032,.021,'Fio','Tambor',n=10)
    tubo([(1.31,0,0),(1.35,0,.03),(1.35,0,.31),(1.39,0,.36),(1.47,0,.36)],.037,'Ouro','Manivela',12)
    volta((1.45,0,.36),X,[(-.04,.001),(-.025,.066),(0,.082),(.11,.064),(.18,.083),(.202,.066),(.21,.001)],'Cereja','Manivela')
    disco((1.652,0,.36),X,.045,.026,'Ouro','Manivela')
    for (grupo,mat),(v,f,s) in lotes.items():
        mesh=bpy.data.meshes.new(grupo+'_'+mat)
        mesh.from_pydata(v,[],f);mesh.materials.append(materiais[mat])
        mesh.polygons.foreach_set('use_smooth',s);mesh.update()
        ob=bpy.data.objects.new(mesh.name,mesh);colecao.objects.link(ob)
    # Apenas a coleção criada aqui é exportada. Não remove nem seleciona objetos do usuário.
    with bpy.context.temp_override(scene=cena,view_layer=cena.view_layers[0]):
        bpy.ops.export_scene.gltf(filepath=str(PASTA/'Globo.glb'),
           collection=colecao.name,export_animations=False,export_yup=True,export_texcoords=False)
    bpy.data.libraries.write(str(PASTA/'Globo.blend'),{cena},fake_user=True,compress=True)
    print('Globo',len(lotes),sum(len(f) for _,f,_ in lotes.values()),(PASTA/'Globo.glb').stat().st_size)
construir()
