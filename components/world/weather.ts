import * as T from 'three';
import { isles, type Sky } from './atlas';

const palettes = [
    [0x9adcf5, 0xfaffeb, 0xfff3d4, 0x1489ae, 0x5de5ce],
    [0xffac85, 0xffc497, 0xff9955, 0x465998, 0xe29888],
    [0x14224b, 0x7ea4f6, 0xa4bcff, 0x10204b, 0x135477],
].map((p) => p.map((c) => new T.Color(c)));

export function atmosphere(stage: T.Scene, sun: T.DirectionalLight, ambient: T.HemisphereLight) {
    const colors = palettes[0].map((c) => c.clone());
    stage.background = colors[0];

    const uniforms = {
        time: { value: 0 },
        deep: { value: colors[3] },
        shallow: { value: colors[4] },
        glint: { value: colors[2] },
        shores: { value: isles.map((s) => new T.Vector4(s.x, s.z, s.rx, s.rz)) },
    };
    const sea = new T.Mesh(
        new T.PlaneGeometry(210, 210),
        new T.ShaderMaterial({
            uniforms,
            vertexShader: `varying vec3 p;
            void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
            fragmentShader: `varying vec3 p;
        uniform vec4 shores[${isles.length}];
        uniform vec3 deep,shallow,glint;
        uniform float time;
        void main(){
            vec2 uv=p.xz;
            float d=100.;
            for(int i=0;i<${isles.length};i++){
                vec4 a=shores[i];d=min(d,(length((uv-a.xy)/a.zw)-1.08)*a.w);
            }
            float ripple=sin(uv.x*3.+time+sin(uv.y*1.6))+sin(uv.y*8.-time*1.7+uv.x);
            float wave=sin(uv.y*17.+ripple*1.9-time*1.7);
            vec3 color=mix(shallow,deep,smoothstep(0.,6.,d+ripple*.16));
            color*=.97+.038*ripple+.02*wave;
            float foam=1.-smoothstep(.01,.08,abs(d-.12-.08*ripple-.08*sin(time*2.)));
            vec3 viewDir=normalize(cameraPosition-p);
            float shine=pow(max(0.,dot(viewDir,normalize(vec3(.28,.6,1.)))),24.);
            color+=glint*(.54*foam+.38*smoothstep(1.74,2.,ripple)*smoothstep(.5,1.,wave)+shine*(.10+.18*smoothstep(.65,1.,wave)));
            gl_FragColor=vec4(color,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }`,
        }),
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.092;
    stage.add(sea);
    const clouds = new T.InstancedMesh(
        new T.DodecahedronGeometry(1),
        new T.MeshLambertMaterial({ flatShading: true }),
        30,
    );
    const fish = new T.InstancedMesh(
        new T.OctahedronGeometry(1),
        new T.MeshBasicMaterial({ color: 0xffb543 }),
        18,
    );
    clouds.frustumCulled = fish.frustumCulled = false;
    stage.add(clouds, fish);
    const dummy = new T.Object3D();
    const ship = new T.Group();
    stage.add(ship);
    for (const [w, h, d, y, z, color] of [
        [1.2, 0.6, 3.7, 0.12, 0, 0x25374b],
        [1.23, 0.13, 3.71, 0.31, 0, 0xf35a32],
        [1, 0.65, 1.2, 0.71, -0.7, 0xfff3df],
        [0.48, 0.69, 0.4, 1.21, -0.83, 0xbc4121],
        [0.9, 0.4, 1.5, 0.61, 0.76, 0xfab537],
    ]) {
        const part = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }));
        part.position.set(0, y, z);
        ship.add(part);
    }
    let phase = 0;
    return (t: number, dt: number, sky: Sky, reduce: boolean) => {
        const target =
            sky === 'Auto'
                ? 1 - Math.cos((t * Math.PI) / 95)
                : sky === 'Night'
                  ? 2
                  : sky === 'Sunset'
                    ? 1
                    : 0;
        phase = reduce ? target : T.MathUtils.damp(phase, target, 4, dt);
        const index = phase < 1 ? 0 : 1,
            night = Math.max(0, phase - 1);
        colors.forEach((c, i) =>
            c.lerpColors(palettes[index][i], palettes[index + 1][i], phase - index),
        );
        ambient.color.copy(colors[1]);
        sun.color.copy(colors[2]);
        ambient.intensity = 1.59 - night * 0.43;
        sun.intensity = 2.27 - night * 1.4;
        sun.position.set(-10, 15 - 10 * Math.min(1, phase) + night * 7, 5);
        uniforms.time.value = t;
        for (let i = 0; i < 30; i++) {
            const k = Math.floor(i / 5),
                j = i % 5,
                a = k * 1.047 + t * 0.018;
            dummy.position.set(
                23 * Math.cos(a) + j - 2,
                5 + Math.sin(j * 0.8) * 0.8,
                21 * Math.sin(a),
            );
            dummy.scale.set(1.45, 0.62 + Math.sin(j * 0.77) * 0.44, 1.05);
            dummy.updateMatrix();
            clouds.setMatrixAt(i, dummy.matrix);
        }
        clouds.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 18; i++) {
            const a = t * 0.22 + i * 0.067 + Math.floor(i / 6) * 2;
            dummy.position.set(
                7.87 * Math.sin(a),
                -0.081 + Math.max(0, Math.sin(t * 2 + i) - 0.76),
                6.67 * Math.cos(a),
            );
            dummy.rotation.y = a + 1.57;
            dummy.scale.set(0.047, 0.036, 0.14);
            dummy.updateMatrix();
            fish.setMatrixAt(i, dummy.matrix);
        }
        dummy.rotation.y = 0;
        fish.instanceMatrix.needsUpdate = true;
        ship.position.set(
            Math.sin(t * 0.075) * 17,
            0.01 + Math.sin(t) * 0.06,
            Math.cos(t * 0.075) * 15,
        );
        ship.rotation.y = t * 0.075 + 1.57;
        ship.rotation.z = 0.04 * Math.sin(t * 1.5);
        return night;
    };
}
