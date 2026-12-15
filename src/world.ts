import * as T from 'three'

const steel = 0x435062,
  dark = 0x172338,
  cold = 0x91fff6,
  pink = 0xff587f,
  gold = 0xffb453
const cube = new T.BoxGeometry()
const pipe = new T.CylinderGeometry(1, 1, 1, 16)
const core = new T.IcosahedronGeometry(1, 0)
const ring = new T.TorusGeometry(1, 0.04, 6, 32)
const armor = new T.MeshPhongMaterial({ flatShading: true, shininess: 35 })
const neon = new T.MeshBasicMaterial()
function part(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  lit = false,
) {
  const mesh = new T.Mesh(geometry, (lit ? neon : armor).clone())
  mesh.material.color.setHex(color)
  mesh.position.set(x, y, z)
  mesh.scale.set(w, h, d)
  parent.add(mesh)
  return mesh
}

function district(stage: number) {
  const scene = new T.Scene()
  const sky = [0x153246, 0x563a66, 0x19314b, 0x495778][stage]
  scene.background = new T.Color(sky)
  scene.fog = stage === 3 ? new T.Fog(sky, 13, 48) : new T.FogExp2(sky, stage === 2 ? 0.036 : 0.052)
  scene.add(new T.HemisphereLight(0xe5f7ff, 0x8292bd, 1.15))
  const key = new T.DirectionalLight(0xffe9d5, 1.5)
  key.position.set(-4, 8, 4)
  scene.add(key)
  function light(x: number, y: number, z: number, color: number, power: number) {
    const bulb = new T.PointLight(color, power, 12, 1.7)
    bulb.position.set(x, y, z)
    scene.add(bulb)
  }
  const blocks = [new T.InstancedMesh(cube, armor, 4000), new T.InstancedMesh(cube, neon, 4000)]
  blocks.forEach((batch) => {
    batch.count = 0
    scene.add(batch)
  })
  const transform = new T.Object3D()
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    lit = false,
    tilt = 0,
  ) {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.z = tilt
    transform.updateMatrix()
    const batch = blocks[Number(lit)]
    batch.setColorAt(batch.count, new T.Color(color))
    batch.setMatrixAt(batch.count++, transform.matrix)
  }
  function sign(
    text: string,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    color: number,
  ) {
    const board = document.createElement('canvas')
    board.width = 512
    board.height = 128
    const ctx = board.getContext('2d')!
    ctx.fillStyle = '#10182a'
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = ctx.fillStyle = '#' + color.toString(16).padStart(6, '0')
    ctx.lineWidth = 9
    ctx.strokeRect(0, 0, 512, 128)
    ctx.font = '84px ArkPixel, LanternExtras, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(text, 256, 92, 472)
    const map = new T.CanvasTexture(board)
    map.colorSpace = T.SRGBColorSpace
    const panel = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }))
    panel.position.set(x, y, z)
    scene.add(panel)
  }
  let seed = 76
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  box(0, -0.11, -15, 40, 0.2, 40, stage === 2 ? 0x788ba0 : 0x28364b)
  if (stage === 0) {
    const vault = new T.CylinderGeometry(5, 5, 38, 32, 1, true, -Math.PI / 2, Math.PI)
    const roof = part(scene, vault, steel, 0, 0, -16, 1, 1, 1)
    roof.rotation.x = -Math.PI / 2
    roof.material.side = T.DoubleSide
    box(0, 0, -14, 3.7, 0.03, 36, 0x195169)
    for (let k = 0; k < 10; k++) {
      const z = -2 - 3.3 * k
      for (let j = 0; j < 18; j++) {
        const a = ((j + 0.5) * Math.PI) / 18
        box(4.86 * Math.cos(a), 4.86 * Math.sin(a), z, 0.32, 0.87, 0.33, dark, false, a)
      }
      for (const s of [-1, 1]) {
        box(s * 3.4, 0.11, z, 3, 0.25, 3.26, steel)
        box(s * 2, 0.24, z, 0.08, 0.04, 3.24, 0xd0a357)
        box(s * 3.64, 2.5, z, 0.49, 0.2, 0.65, dark)
        box(s * 3.61, 2.38, z, 0.45, 0.09, 0.54, k % 3 ? cold : gold, true)
        for (let n = 0; n < 3; n++) {
          const x = s * (4.02 - n * 0.17),
            y = 0.68 + n * 0.49
          part(scene, pipe, n === 1 ? 0xb65838 : steel, x, y, z, 0.19, 3.34, 0.19).rotation.x =
            Math.PI / 2
          part(scene, pipe, dark, x, y, z, 0.23, 0.18, 0.23).rotation.x = Math.PI / 2
        }
      }
      if (k < 4) light(k % 2 ? 3 : -3, 2.1, z, k % 2 ? cold : gold, 22)
    }
    sign('DRAIN  07', 0, 3.54, -8.55, 3, 0.74, gold)
    for (let i = 0; i < 460; i++)
      box(
        random() * 3.6 - 1.8,
        0.019,
        -random() * 24,
        0.04 + random() * 0.48,
        0.005,
        0.025,
        random() < 0.2 ? 0x538e99 : 0x244358,
        true,
      )
  }
  if (stage === 1) {
    for (const s of [-1, 1]) {
      box(2.5 * s, 0, -15, 0.07, 0.01, 34, 0xb9a383)
      for (let i = 0; i < 9; i++) {
        if (i === 2 && s > 0) continue
        const z = -3 - i * 4.2,
          h = 7 + random() * 16,
          x = s * (6.6 + random())
        const color = (i + (s > 0 ? 1 : 0)) % 2 ? pink : cold
        box(x, h / 2, z, 4, h, 4.1, random() < 0.5 ? steel : dark)
        box(s * 5, 0.08, z, 2.5, 0.16, 4.2, steel)
        box(s * 4.84, 2.95, z, 1.9, 0.24, 4.08, dark)
        box(s * 3.89, 2.96, z, 0.055, 0.1, 4, color, true)
        for (let j = 0; j < 5; j++) {
          box(s * 4.77, 1.57, z - 1.55 + j * 0.76, 0.13, 2.42, 0.65, 0x31526a)
          for (let row = 4; row < h; row += 2.2)
            box(
              x - s * 2.02,
              row,
              z - 1.55 + j * 0.76,
              0.05,
              1,
              0.49,
              random() < 0.2 ? 0xffbb81 : 0x395276,
              true,
            )
        }
        box(s * 4.48, 4, z + 1.9, 0.12, 8, 0.12, 0x131c2d)
        sign(
          (s > 0 ? ['夜 市', '旅 社', '茶', '電 気'] : ['喫 茶', '電 車', '星 町', '映 画'])[i % 4],
          s * 4.21,
          3.66,
          z + 2.1,
          2.12,
          0.86,
          color,
        )
        if (i < 3) light(s * 3.42, 2, z, color, 25)
        for (let n = 0; n < 52; n++) {
          const r = random()
          box(
            s * (2.1 + random() * 1.58),
            0.006,
            z + random() * 4,
            0.028 + random() * 0.27,
            0.006,
            0.04,
            r > 0.85 ? color : 0x35445b,
            true,
          )
        }
      }
    }
    for (let j = 0; j < 4; j++)
      for (let i = -22; i <= 22; i++)
        box(
          i * 0.22,
          4.8 + j * 0.36 + i * i * 0.003,
          -8 - j * 1.1,
          0.24,
          0.035,
          0.038,
          dark,
          false,
          i * 0.025,
        )
    box(0, 5, -32, 13, 10, 2, dark)
    sign('新 艾 利 西 恩', 0, 5, -30, 10, 2, pink)
  }
  if (stage === 2) {
    box(0, 4.95, -12, 17, 0.2, 32, steel)
    for (let i = -8; i <= 8; i++) box(i, 0, -12, 0.019, 0.01, 30, steel)
    for (let i = 0; i < 26; i++) box(0, 0, -i, 17, 0.01, 0.019, steel)
    for (const s of [-1, 1]) {
      box(7 * s, 2, -11, 0.3, 6, 28, dark)
      for (let i = 0; i < 7; i++) {
        const z = -3 - i * 3
        box(s * 2.1, 4.78, z, 0.44, 0.05, 2.38, 0xe4ffff, true)
        box(s * 6.6, 2, z, 0.13, 4, 2.85, 0x4d95ba)
        box(s * 6.43, 2, z + 1.32, 0.1, 3.9, 0.06, cold, true)
        for (let j = 0; j < 6; j++)
          box(s * 6.4, 0.45 + j * 0.58, z, 0.46, 0.045, 2.85, whiteBlue, true)
        if (i === 2 || i === 5) continue
        const x = s * 3.65
        box(x, 1.05, z, 1, 2.1, 2.9, steel)
        for (let j = 0; j < 4; j++) {
          box(x, 0.36 + j * 0.54, z, 1.35, 0.075, 2.96, whiteBlue)
          box(x, 0.33 + j * 0.54, z + 1.49, 1.38, 0.084, 0.04, j === 3 ? gold : cold, true)
          for (let n = 0; n < 10; n++) {
            const color = [0xf68c58, 0x63d8c5, 0xdac783, 0xc04b68, 0x86aac9][
              Math.floor(random() * 5)
            ]
            box(x - s * 0.53, 0.58 + j * 0.54, z - 1.28 + n * 0.28, 0.24, 0.36, 0.21, color)
            if (n < 4) box(x - 0.47 + n * 0.31, 0.6 + j * 0.54, z + 1.41, 0.23, 0.38, 0.28, color)
          }
        }
        sign(i % 2 ? '饮 品' : '零 食', x, 2.58, z + 1.54, 1.3, 0.4, cold)
      }
      light(s * 2, 4.3, -6, whiteBlue, 23)
      light(s * 3, 3, -13, cold, 21)
    }
    for (let i = -4; i <= 4; i++) {
      box(i * 1.5, 2, -19, 1.43, 4, 0.1, 0x285d80)
      box(i * 1.5 + 0.73, 2, -18.9, 0.08, 4, 0.1, dark)
      box(i * 1.5, 1.35, -18.8, 1.5, 0.11, 0.1, gold, true)
    }
    sign('24 H   夜间便利店', 0, 3.96, -16, 7, 0.91, cold)
  }
  if (stage === 3) {
    const stone = 0x596274
    // The courtyard axis stays clear from the steps to the open nave.
    for (let j = 0; j < 15; j++) {
      for (let i = -3; i <= 3; i++)
        box(
          i * 1.18,
          0.016 + j * 0.012,
          -2 - j * 1.28,
          1.153,
          0.15,
          1.24,
          random() < 0.6 ? 0x38435a : 0x455369,
        )
    }
    for (let j = 0; j < 6; j++) box(0, 0.24 + j * 0.14, -13 - j * 0.57, 6, 0.2, 0.57, stone)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const x = side * (3.6 + i * 0.86)
        const h = i === 0 ? 17 : i < 4 ? 10 - i : Math.floor(random() * 9 + 3)
        for (let j = 0; j < h; j++) {
          if (i >= 2 && i <= 3 && j >= 4 && j < 9) continue
          box(x, 0.265 + j * 0.53, -14, 0.83, 0.51, 1.1, random() < 0.55 ? stone : steel)
        }
        if (i === 0) {
          box(x, 8.94, -14, 1.25, 0.23, 1.55, stone)
          box(x, 9.55, -14, 0.57, 1.1, 0.67, dark)
        }
      }
      for (let j = 0; j < 13; j++) {
        const a = ((j + 0.5) * Math.PI) / 26
        box(
          side * 3.26 * Math.cos(a),
          4.35 + 3.26 * Math.sin(a),
          -13.38,
          0.62,
          0.38,
          0.82,
          stone,
          false,
          side * a,
        )
      }
      box(side * 3.27, 2.15, -13.36, 0.63, 4.4, 0.83, stone)
      for (let i = 0; i < 7; i++) {
        const z = -4 - i * 2.4
        box(side * 5.6, 0.46, z, 1.1, 0.92, 2.34, steel)
        if (i % 3 === 1) {
          box(side * 5.6, 2.15, z, 1, 4.3, 1.05, stone)
          box(side * 5.6, 4.3, z, 1.33, 0.32, 1.35, dark)
          box(side * 5.6, 4.61, z, 0.5, 0.34, 0.55, gold, true)
        }
      }
      for (const z of [-5, -11]) {
        box(side * 3.85, 0.57, z, 0.58, 1.06, 0.58, dark)
        box(side * 3.85, 1.23, z, 0.31, 0.43, 0.31, gold, true)
        box(side * 3.85, 1.52, z, 0.56, 0.12, 0.56, steel)
        light(side * 3.84, 1.32, z, gold, 17)
      }
      for (let j = 0; j < 150; j++) {
        const x = side * (2.4 + random() * 2.74),
          z = -2.3 - random() * 11
        box(
          x,
          0.15 + random() * 0.14,
          z,
          random() * 0.46 + 0.08,
          0.11 + random() * 0.27,
          0.39,
          random() > 0.5 ? stone : dark,
          false,
          random() - 0.5,
        )
      }
      for (let i = 0; i < 17; i++) {
        const x = side * (8 + random() * 20),
          z = -49 - random() * 23
        box(x, 1, z, 2 + random() * 4, random() * 23, 4, dark)
        if (i % 2 === 0) {
          box(x, 3, z + 4, 0.33, 6, 0.32, dark, false, 0.05)
          for (let k = 0; k < 5; k++)
            box(
              x + Math.sin(k),
              3 + k * 0.69,
              z + 4,
              0.13,
              2.86,
              0.14,
              dark,
              false,
              Math.cos(k) * 1.04,
            )
        }
      }
    }
    box(0, 3.15, -32, 0.4, 5.7, 0.35, dark)
    box(0, 4.56, -32, 2.6, 0.29, 0.33, dark)
    part(scene, core, 0xffddac, 1.7, 4.65, -32, 2.5, 2.5, 2.5, true).material.fog = false
    light(0, 4, -10, 0x9bc4ff, 23)
    const grass = new T.InstancedMesh(cube, armor, 1500)
    grass.count = 0
    for (const side of [-1, 1]) {
      for (let i = 0; i < 690; i++) {
        const d = 2.7 + random() ** 2 * 13
        transform.position.set(side * (2.21 + random() * 3), 0.36, -d)
        transform.scale.set(d < 8 ? 0.034 : 0.15, 0.23 + random() * 0.85, 0.06)
        transform.rotation.z = random() * 1.1 - 0.55
        transform.updateMatrix()
        grass.setColorAt(grass.count, new T.Color(random() < 0.4 ? 0x829465 : 0x406664))
        grass.setMatrixAt(grass.count++, transform.matrix)
      }
      transform.position.set(3.46 * side, 6.9, -12.58)
      transform.scale.set(0.47, 3.56, 0.06)
      transform.rotation.z = 0.06
      transform.updateMatrix()
      grass.setColorAt(grass.count, new T.Color(0xad3142))
      grass.setMatrixAt(grass.count++, transform.matrix)
    }
    const wind = { value: 0 }
    const cloth = armor.clone()
    cloth.customProgramCacheKey = () => 'courtyard'
    cloth.onBeforeCompile = (shader) => {
      shader.uniforms.wind = wind
      shader.vertexShader =
        'uniform float wind;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        float anchored=instanceMatrix[3].y>3.0 ? .5-position.y : position.y+.5;
        transformed.x+=anchored*anchored*wind*min(4.0,.15/length(instanceMatrix[0].xyz));
      `,
        )
    }
    grass.material = cloth
    scene.add(grass)
    scene.userData.wind = wind
  }
  landmarks(stage, scene)
  return scene
}
const turn = (Math.PI * 2) / 5
const stops = [new T.Vector3()]
for (let i = 0; i < 5; i++) {
  const offset = new T.Vector3(0, 0, -24).applyAxisAngle(new T.Vector3(0, 1, 0), turn * i)
  stops.push(stops[i].clone().add(offset))
}
function landmarks(stage: number, scene: T.Scene) {
  const metal = 0x36485a,
    rock = 0x667386
  const wet = new T.MeshPhongMaterial({ shininess: 98, specular: 0x9cece5 })
  const matrix = new T.Object3D()
  const staticBlocks = [
    new T.InstancedMesh(cube, wet, stage === 3 ? 6000 : 1400),
    new T.InstancedMesh(cube, neon, 1600),
  ]
  for (const b of staticBlocks) {
    b.count = 0
    scene.add(b)
  }
  let station = 0
  function place(x: number, y: number, z: number) {
    const v = new T.Vector3(x, y, z)
    if (stage === 3) v.applyAxisAngle(new T.Vector3(0, 1, 0), turn * station).add(stops[station])
    return v
  }
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    on = false,
    angle = 0,
  ) {
    matrix.position.copy(place(x, y, z))
    matrix.rotation.set(0, station * turn, angle, 'YXZ')
    matrix.scale.set(w, h, d)
    matrix.updateMatrix()
    const batch = staticBlocks[Number(on)]
    batch.setColorAt(batch.count, new T.Color(color))
    batch.setMatrixAt(batch.count++, matrix.matrix)
  }
  function lamp(x: number, y: number, z: number, color: number, power: number) {
    const l = new T.PointLight(color, power, 10, 1.75)
    l.position.copy(place(x, y, z))
    scene.add(l)
  }
  function board(text: string, x: number, y: number, z: number, w: number, color: string) {
    const face = document.createElement('canvas')
    face.width = 768
    face.height = 144
    const ctx = face.getContext('2d')!
    ctx.fillStyle = '#112033'
    ctx.fillRect(0, 0, 768, 144)
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = 7
    ctx.strokeRect(2, 2, 764, 140)
    ctx.font = '84px ArkPixel, LanternExtras, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(text, 384, 100, 705)
    const map = new T.CanvasTexture(face)
    map.colorSpace = T.SRGBColorSpace
    const faceMesh = new T.Mesh(
      new T.PlaneGeometry(w, w * 0.1875),
      new T.MeshBasicMaterial({ map }),
    )
    faceMesh.position.copy(place(x, y, z))
    faceMesh.rotation.y = station * turn
    scene.add(faceMesh)
  }
  if (stage === 0) {
    const drips = new T.Group()
    scene.add(drips)
    scene.userData.drips = drips
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const x = 3.25 * s,
          z = -4 - j * 3.4
        part(scene, ring, 0xeb5d42, x, 1.4, z, 0.46, 0.46, 0.6)
        for (let i = 0; i < 3; i++)
          block(x, 1.4, z, 0.87, 0.048, 0.06, 0xea724e, false, (i * Math.PI) / 3)
        block(x, 1.4, z - 0.35, 0.21, 0.21, 0.78, metal)
        block(3.7 * s, 1.77, z - 0.7, 0.04, 0.04, 2.96, 0x77baae, true)
        for (let i = 0; i < 5; i++)
          part(drips, cube, cold, 2.68 * s + i * 0.017, i * 0.6, z, 0.022, 0.14, 0.022, true)
      }
      for (let i = 0; i < 6; i++) {
        const z = -16 - i * 2.3
        block(3.45 * s, 1.6, z, 1.36, 3.2, 2.12, metal)
        block(3.44 * s, 2, z + 1.09, 1.2, 0.85, 0.06, dark)
        block(3.44 * s, 2, z + 1.13, 1.03, 0.7, 0.04, 0x147575, true)
        for (let n = 0; n < 7; n++) {
          block(
            3.42 * s,
            1.78 + n * 0.073,
            z + 1.16,
            0.25 + 0.61 * Math.abs(Math.sin(n + i)),
            0.018,
            0.02,
            cold,
            true,
          )
          block(
            3.44 * s - 0.43 + n * 0.14,
            1.37,
            z + 1.09,
            0.074,
            0.09,
            0.08,
            n % 3 ? gold : pink,
            true,
          )
        }
        block(3.46 * s, 0.88, z + 1.25, 1.54, 0.19, 0.64, rock)
        block(2.73 * s, 1.94, z, 0.035, 0.72, 1.66, i % 2 ? 0x187e88 : 0x305075, true)
        for (let j = 0; j < 5; j++) block(2.7 * s, 0.55 + 0.12 * j, z, 0.055, 0.047, 1.57, dark)
      }
    }
    for (let col = -2; col <= 2; col++) {
      const x = col * 1.17
      block(x, 1.43, -24, 1.13, 2.8, 0.78, metal)
      block(x, 1.95, -23.58, 1, 0.93, 0.05, dark)
      for (let line = 0; line < 9; line++)
        block(
          x,
          1.61 + line * 0.08,
          -23.54,
          0.52 + 0.25 * Math.cos(line * 2 + col),
          0.032,
          0.02,
          col === 1 ? pink : cold,
          true,
        )
      for (let i = 0; i < 5; i++)
        block(x - 0.41 + i * 0.2, 1.17, -23.5, 0.1, 0.1, 0.1, i === col ? pink : gold, true)
      block(x, 0.82, -23.35, 1.11, 0.15, 0.74, rock)
    }
    block(0, 0.07, -24, 6, 0.137, 24, metal)
    for (let z = -13; z > -31; z -= 1.65) block(0, 0.141, z, 6, 0.01, 0.032, 0x19293d)
    block(0, 3.89, -23, 7.9, 0.22, 19, metal)
    for (let z = -15; z > -30; z -= 3) block(0, 3.74, z, 3.4, 0.09, 0.16, cold, true)
    board('泵站中控   /   断联', 0, 3.15, -19, 4.3, '#fbc274')
    lamp(0, 2.9, -17, cold, 28)
    lamp(1, 2, -23, pink, 11)
  }
  if (stage === 1) {
    for (const s of [-1, 1]) {
      for (let n = 0; n < 3; n++) {
        const x = 3.17 * s,
          z = -5 - n * 3.4
        block(x, 0.65, z, 0.8, 1.3, 1.35, metal)
        for (let i = 0; i < 6; i++)
          block(x, 0.3 + i * 0.15, z + 0.7, 0.69, 0.064, 0.06, i % 2 ? gold : dark)
        block(x, 1.8, z, 0.12, 1.3, 0.12, metal)
        block(x, 2.52, z, 0.85, 0.14, 0.22, gold, true)
      }
      for (let j = 0; j < 6; j++) {
        const z = -16 - j * 3.1,
          x = 3.75 * s
        block(x, 0.53, z, 1.72, 1.06, 2.68, 0x503744)
        block(x, 1.08, z, 1.86, 0.11, 2.86, 0x8c6a65)
        for (let i = 0; i < 9; i++) {
          block(x - 0.79 + 0.2 * i, 3.28, z, 0.207, 0.21, 2.98, i % 2 ? 0xd74c55 : 0xf6b779)
          block(
            x - 0.74 + 0.184 * i,
            1.28,
            z + 1.28,
            0.143,
            0.34,
            0.17,
            i % 2 ? 0xf1a353 : 0x75a07c,
          )
        }
        block(x - s * 0.73, 2.25, z + 1, 0.1, 2.3, 0.1, dark)
        part(scene, core, 0xff8055, x - s * 1, 2.77, z, 0.28, 0.43, 0.28, true)
      }
    }
    for (let i = -8; i <= 8; i++) {
      block(i * 0.43, 3.7 + i * i * 0.019, -20, 0.46, 0.03, 0.03, dark, false, i * 0.08)
      if (i % 2 === 0)
        part(
          scene,
          core,
          i % 4 ? gold : pink,
          i * 0.43,
          3.39 + i * i * 0.019,
          -20,
          0.17,
          0.3,
          0.17,
          true,
        )
    }
    board('夜市  ·  末班车已停运', 0, 4.08, -24, 6, '#ffc591')
    lamp(-2, 2.5, -17, gold, 28)
    lamp(2, 2.5, -20, pink, 28)
  }
  if (stage === 2) {
    block(0, -0.11, 10, 19, 0.21, 20, 0x365276)
    block(0, 5, 6, 17, 0.2, 13, 0x273747)
    for (const s of [-1, 1]) {
      block(5.4 * s, 2.35, 2, 6.35, 4.7, 0.17, 0x377582)
      for (let j = 0; j < 6; j++) block((2.3 + j) * s, 2.35, 2.15, 0.085, 4.7, 0.17, dark)
      block(5.3 * s, 1.32, 2.17, 6.1, 0.14, 0.09, gold, true)
      block(s * 4.35, 0.78, 6, 2.4, 1.52, 3, metal)
      block(s * 4.35, 1.56, 6, 2.48, 0.15, 3.12, whiteBlue)
      block(s * 4.2, 2, 6, 1.5, 0.95, 0.15, dark)
      block(s * 4.2, 2, 6.11, 1.25, 0.69, 0.08, 0x26938f, true)
      board(s < 0 ? '自助结账' : '取件柜', s * 4.12, 2.91, 6.1, 2, '#a7fff2')
    }
    block(0, 4.18, 2, 16, 1, 0.22, 0x154c4a)
    block(0, 3.64, 2, 16, 0.1, 0.22, gold, true)
    board('24 H    夜间便利店', 0, 4.17, 2.25, 5.2, '#a2ffed')
    lamp(0, 4, 5, cold, 45)
  }
  if (stage !== 3) return
  // Repeated stonework shares two instanced draws across the five stations.
  const limestone = 0x9ba2b4,
    shadow = 0x202937
  function pier(x: number, z: number, height: number, width: number) {
    for (const sign of [-1, 1]) {
      block(x + sign * width * 0.31, height / 2, z + 0.39, width * 0.18, height, 0.2, rock)
      block(x + sign * width * 0.31, height / 2, z + 0.5, width * 0.052, height, 0.03, limestone)
    }
    for (const y of [0.23, 0.51, height - 0.28, height]) {
      block(x, y, z, width * 1.55, 0.19, 1.2, rock)
      block(x, y + 0.105, z, width * 1.58, 0.045, 1.23, limestone)
    }
  }
  function tracery(x: number, y: number, z: number, r: number, color: number) {
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10
      block(x + r * Math.cos(a), y + r * Math.sin(a), z, 0.095, 0.34 * r, 0.14, color, false, a)
      if (i % 2 === 0)
        block(
          x + 0.53 * r * Math.cos(a),
          y + 0.53 * r * Math.sin(a),
          z,
          0.86 * r,
          0.06,
          0.12,
          color,
          false,
          a,
        )
    }
    block(x, y, z, 0.19, 0.19, 0.23, gold, true, Math.PI / 4)
  }
  for (station = 0; station < 5; station++) {
    block(0, -0.17, -12, 22, 0.3, 26, 0x273749)
    for (let i = 0; i < 16; i++) {
      block(0, 0.001, -1.5 * i, 5.1, 0.04, 1.47, i % 2 ? 0x414757 : 0x384056)
      for (const s of [-1, 1]) block(s * 2.58, 0.07, -1.5 * i, 0.08, 0.08, 1.48, rock)
    }
    if (station === 0) {
      for (let i = 0; i < 6; i++) {
        const z = -12.72 - i * 0.57
        block(0, 0.33 + i * 0.14, z, 5.99, 0.037, 0.11, limestone)
        for (const side of [-1, 1]) block(side * 2.86, 0.53 + i * 0.14, z, 0.26, 0.43, 0.6, rock)
      }
      for (const side of [-1, 1]) {
        pier(side * 3.27, -13.15, 4.34, 0.75)
        for (let j = 0; j < 17; j++) {
          const a = ((j + 0.5) * Math.PI) / 34
          block(
            side * 2.89 * Math.cos(a),
            4.3 + 2.89 * Math.sin(a),
            -13.04,
            0.13,
            0.26,
            0.5,
            limestone,
            false,
            side * a,
          )
        }
        const x = side * 5.75
        for (let j = -1; j <= 1; j++) block(x + j * 0.71, 3.65, -13.35, 0.084, 3, 0.18, limestone)
        block(x, 2.2, -13.23, 2, 0.2, 0.65, rock)
        tracery(x, 4.51, -13.16, 0.69, limestone)
        for (const z of [-6, -10]) {
          block(side * 3.63, 1.04, z, 0.14, 2.03, 0.14, shadow)
          block(side * 3.63, 2.11, z, 0.47, 0.09, 0.47, rock)
          block(side * 3.63, 1.89, z, 0.26, 0.39, 0.26, gold, true)
        }
        block(side * 3.63, 1.29, -8, 0.1, 0.12, 4, rock)
      }
      continue
    }
    const hue = [cold, gold, cold, 0x94c57e, pink][station]
    lamp(-2.8, 2.9, -6, hue, 30)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const z = -4 - i * 2.7,
          x = side * 4.9
        if (station === 1) {
          block(x - side * 1.1, 3.36, z, 0.17, 6.72, 0.69, rock)
          for (let j = 0; j < 7; j++) {
            block(x - side * 1.08, j + 0.25, z, 0.32, 0.19, 0.92, limestone)
            block(x + side * 0.49, j + 0.45, z + 1.21, 0.52, 0.035, 0.07, shadow)
          }
          for (const k of [-1, 1]) block(x + k * 0.34, 2.4, z + 1.31, 0.12, 2.6, 0.23, rock)
          block(x, 5, z, 2.1, 10, 2.4, steel)
          for (let y = 1; y < 8; y += 2) block(x, y, z, 2.36, 0.22, 2.65, dark)
          block(x, 2.4, z + 1.25, 0.37, 2, 0.08, gold, true)
        } else if (station === 2) {
          pier(x, z, 4.4, 0.75)
          for (const band of [1.62, 3.48]) block(x, band, z, 0.96, 0.09, 1.04, rock)
          for (let j = 0; j < 3; j++)
            block(x + side * 0.87, 2.78, z - 0.43 - j * 0.7, 0.18, 4.75, 0.075, shadow)
          for (const y of [1, 2.49, 3.74, 4.59])
            block(x + side * 0.87, y, z - 1.35, 0.21, 0.11, 2.65, rock)
          block(x, 2.6, z, 0.66, 5.2, 0.73, rock)
          block(x, 4.6, z, 1.2, 0.37, 1.1, steel)
          block(side * 6, 2.6, z - 0.9, 0.15, 4.55, 1.76, i % 2 ? 0x25698b : 0x56529d, true)
          for (let k = 0; k < 9; k++) {
            const a = k * 0.174
            block(
              side * 4.88 * Math.cos(a),
              4.48 + 3.2 * Math.sin(a),
              z,
              0.6,
              1,
              0.66,
              rock,
              false,
              side * a,
            )
          }
        } else if (station === 3) {
          for (let j = 0; j < 3; j++) {
            const u = x + side * (j * 1.8 - 1.18)
            block(u, 0.67, z + 0.5 * j, 0.89, 1.48, 0.32, rock, false, 0.12 * Math.sin(i + j))
            block(u, 0.18, z + 0.5 * j, 1.16, 0.3, 0.68, steel)
            block(u, 1.46, z + 0.5 * j, 0.68, 0.18, 0.4, limestone)
            for (const y of [0.55, 0.65, 1.08])
              block(u, y, z + 0.5 * j + 0.21, 0.49, 0.028, 0.04, steel)
            if (j === 0 && i % 2 === 0)
              block(u - 0.38, 0.43, z + 0.37, 0.11, 0.27, 0.11, gold, true)
            block(u, 0.88, z + 0.5 * j + 0.19, 0.44, 0.11, 0.035, dark)
            for (let k = 0; k < 14; k++)
              block(
                u + 0.75 * Math.cos(k),
                0.28,
                z + 0.63 + Math.sin(k),
                0.066,
                0.68 + 0.24 * Math.sin(i + k),
                0.04,
                0x588064,
                false,
                0.65 * Math.sin(k),
              )
          }
          block(x * 1.4, 3, z, 0.35, 6, 0.35, dark, false, 0.2)
          for (let k = 0; k < 4; k++)
            block(
              x * 1.4 + 0.55 * Math.cos(k),
              3.5 + k * 0.66,
              z,
              0.14,
              2.95,
              0.13,
              dark,
              false,
              Math.sin(k),
            )
        } else {
          pier(x, z, 3.92, 0.6)
          for (const band of [4.08, 4.7, 5.36]) block(x, band, z, 0.84, 0.12, 0.84, gold)
          for (const k of [-1, 1]) block(x + k * 0.34, 4.7, z + 0.3, 0.09, 1.32, 0.12, shadow)
          block(x, 2, z, 0.51, 4, 0.51, rock)
          block(x, 4.7, z, 0.52, 1.4, 0.52, 0xd66e95, true)
          block(x, 0.81, z, 2, 0.67, 1.9, dark)
          for (let k = 0; k < 8; k++) {
            const u = x + 0.66 * Math.cos(k)
            block(u, 1.4, z + 0.75 * Math.sin(k), 0.13, 0.52, 0.13, 0xffdda9)
            block(u, 1.74, z + 0.75 * Math.sin(k), 0.09, 0.15, 0.09, gold, true)
          }
        }
      }
    }
    if (station === 1) {
      for (const y of [3.82, 4.06, 5.28])
        block(0, y, -11.32, y < 5 ? 3.65 : 1.81, 0.091, 0.11, gold)
      for (const side of [-1, 1]) {
        block(side * 2.78, 5.3, -11.65, 0.32, 3.52, 0.54, rock, false, -side * 0.75)
        block(side * 3.48, 3.3, -11.7, 0.12, 5.3, 0.14, 0x9e7450)
        pier(side * 3.61, -12, 5.65, 0.58)
        block(side * 3.61, 2.8, -12, 0.5, 5.6, 0.57, steel)
      }
      block(0, 6, -12, 10, 0.45, 2, dark)
      for (let i = 0; i < 9; i++)
        block(0, 5.68 - 0.23 * i, -12, 1.46 + i * i * 0.028, 0.26, 1.2, i === 8 ? gold : 0x986640)
      block(0, 3.55, -12, 0.36, 0.61, 0.6, gold)
    }
    if (station === 3) {
      for (const s of [-1, 1]) {
        block(s * 3.7, 2.44, -15, 0.7, 4.84, 0.67, steel)
        pier(s * 3.7, -15, 4.66, 0.67)
        for (let j = 0; j < 10; j++) {
          const x = s * (3.69 + 0.27 * j)
          block(x, 1.27, -15, 0.07, 2.55, 0.08, shadow)
          block(x, 2.65, -15, 0.17, 0.17, 0.16, gold, false, 0.785)
        }
      }
      block(0, 4.81, -15, 8.28, 0.3, 0.77, rock)
      tracery(0, 5.55, -14.8, 0.83, limestone)
    }
    if (station === 4) {
      for (let i = 0; i < 4; i++)
        block(0, 0.12 + i * 0.12, -14 - i * 0.53, 6.2 - i * 0.38, 0.16, 0.54, rock)
      for (const side of [-1, 1]) {
        block(side * 3.72, 3.7, -17, 0.79, 7.4, 0.89, rock)
        pier(side * 3.72, -17, 7.3, 0.85)
        block(side * 3.35, 4.5, -16.55, 0.68, 4.2, 0.07, 0x733456)
        for (const y of [2.6, 6.47]) block(side * 3.35, y, -16.45, 0.78, 0.07, 0.07, gold)
      }
      tracery(0, 4.4, -17.1, 2.45, rock)
    }
    if (station === 4)
      for (let i = 0; i < 28; i++) {
        const a = (i * Math.PI) / 14
        block(3 * Math.cos(a), 4.4 + 3 * Math.sin(a), -17, 0.22, 0.68, 0.22, gold, true, a)
        block(1.53 * Math.cos(a), 4.4 + 1.53 * Math.sin(a), -17, 0.15, 1.28, 0.1, pink, true, a)
      }
  }
}

const whiteBlue = 0xc8efff

function machine(boss: boolean) {
  const body = new T.Group()
  const glow = boss ? pink : gold
  part(body, core, dark, 0, 0, 0, 0.86, 0.65, 0.55)
  part(body, core, 0x9bafc8, 0, 0.28, 0.03, 0.88, 0.43, 0.57)
  part(body, core, 0x050c1c, 0, 0.03, 0.4, 0.6, 0.35, 0.24)
  part(body, ring, glow, 0, 0.02, 0.64, 0.24, 0.24, 0.24, true)
  part(body, core, glow, 0, 0.02, 0.65, 0.15, 0.15, 0.12, true)
  part(body, core, 0xffffff, 0, 0.02, 0.77, 0.07, 0.07, 0.02, true)
  for (const side of [-1, 1]) {
    for (let i = 0; i < (boss ? 4 : 2); i++) {
      const x = side * (0.87 + 0.18 * i)
      part(
        body,
        core,
        i % 2 ? steel : 0xb2cadb,
        x,
        0.15 - i * 0.18,
        -0.06 * i,
        0.24,
        0.66,
        0.31,
      ).rotation.z = -side * (0.43 + i * 0.24)
      part(
        body,
        cube,
        glow,
        x,
        0.13 - i * 0.18,
        0.27 - 0.06 * i,
        0.07,
        0.48,
        0.05,
        true,
      ).rotation.z = -side * (0.43 + i * 0.24)
    }
    part(body, core, steel, side * 0.43, -0.55, 0, 0.19, 0.52, 0.24).rotation.z = side * 0.35
    part(body, core, glow, side * 0.35, -0.78, 0.12, 0.056, 0.23, 0.08, true)
  }
  if (boss) {
    part(body, ring, gold, 0, 0, -0.45, 1.18, 1.18, 1.18, true)
    for (let i = -2; i <= 2; i++)
      part(body, core, 0xf1bd67, i * 0.29, 0.82, -0.1, 0.12, 0.39, 0.13).rotation.z = -i * 0.27
  }
  return body
}

export type Enemy = {
  word: string
  x: number
  n: number
  lane: number
  boss: boolean
  hit: number
  elite: boolean
  fire: number
}
export type Orb = {
  code: string
  n: number
  left: number
  duration: number
  slot: number
  from: T.Vector3
}
export function flight(orb: Orb) {
  const t = 1 - orb.left / orb.duration
  const depth = -orb.from.z * (1 - t) + 1.05 * t
  const side = orb.slot === 0 ? -1 : 1
  const spread = Math.min(1, t * 5)
  const x = orb.from.x * (1 - spread) + side * Math.min(1.9, depth * (0.34 - 0.15 * t)) * spread
  const y = orb.from.y * (1 - spread) + Math.max(0.75, 1.7 - depth * (0.115 + 0.18 * t)) * spread
  return new T.Vector3(x, y, -depth)
}
export function orbScreen(orb: Orb) {
  const v = flight(orb)
  return { x: 640 - (600 * v.x) / v.z, y: 360 + (600 * (v.y - 1.7)) / v.z }
}
export function project(e: Enemy, stage: number, retreat: number) {
  const boss = e.boss
  const range = boss ? 5.3 + (e.x - 390) * 0.011 : 3.7 + (e.x - 334) * 0.012
  const depth = range - retreat * 0.011
  const scale = boss ? 1.38 : e.elite ? 0.93 : 0.79
  const position = new T.Vector3(e.lane * (depth * 0.322 + 1.02), boss ? 1.81 : 1.49, -depth)
  // Fit the approach lanes between the service cabinets while preserving projected size.
  const fit = boss ? 1 : stage === 3 ? 0.68 : 0.43
  position.x *= fit
  position.y = 1.7 + (position.y - 1.7) * fit
  position.z *= fit
  return { position, scale: scale * fit, depth: depth * fit }
}

export const fragmentLife = 1.35

export function setup() {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!context) return
  const renderer = new T.WebGLRenderer({ canvas, context })
  const debug = context.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug && /swiftshader|llvmpipe/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const camera = new T.PerspectiveCamera(62, 16 / 9, 0.1, 85)
  let logicalWidth = 0, logicalHeight = 0
  function resize(width: number, height: number) {
    if (width === logicalWidth && height === logicalHeight) return
    logicalWidth = width
    logicalHeight = height
    // Preserve the original focal length inside the centred 1280 x 720 playfield.
    camera.aspect = width / height
    camera.zoom = 720 / height
    camera.updateProjectionMatrix()
    const budget = software ? 704 * 396 : 1280 * 720
    const scale = Math.min(Math.sqrt(budget / (width * height)), 3072 / Math.max(width, height))
    renderer.setSize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)), false)
  }
  const scenes = [0, 1, 2, 3].map(district)
  const actors = new T.Group()
  const orbs = [0, 1].map(() => {
    const body = new T.Group()
    part(body, core, 0xff7e22, 0, 0, 0, 0.148, 0.148, 0.148, true)
    part(body, ring, 0xfff3cc, 0, 0, 0, 0.22, 0.22, 0.22, true).rotation.x = 1.35
    part(body, ring, 0xffda76, 0, 0, 0, 0.19, 0.19, 0.19, true)
    return body
  })
  const models = [machine(false), machine(false), machine(false), machine(true)]
  const debris: { body: T.Group; age: number; stage: number }[] = []
  function clearDebris() {
    for (const item of debris) item.body.removeFromParent()
    debris.length = 0
  }
  function shatter(e: Enemy, stage: number) {
    const body = models[e.boss ? 3 : e.lane + 1].clone()
    body.visible = true
    const { position, scale } = project(e, stage, 0)
    body.position.copy(position)
    body.scale.setScalar(scale)
    actors.add(body)
    // Leave wreckage at the impact site as the camera advances.
    scenes[stage].attach(body)
    debris.push({ body, age: -1, stage })
  }
  function frame(
    stage: number,
    enemies: Enemy[],
    seconds: number,
    effectStep: number,
    retreat: number,
    stop: number,
    travel: number,
    shots: Orb[],
  ) {
    const scene = scenes[stage]
    if (actors.parent !== scene) scene.add(actors)
    if (scene.userData.drips)
      scene.userData.drips.children.forEach(
        (m: T.Mesh, i: number) => (m.position.y = 3.48 - ((seconds * 3.6 + i * 0.6) % 3)),
      )
    if (scene.userData.wind)
      scene.userData.wind.value = Math.sin(seconds * 1.6) * 0.63 + 0.25 * Math.sin(seconds * 3.1)
    for (const orb of orbs) orb.visible = false
    for (const shot of shots) {
      const orb = orbs[shot.slot]
      if (orb.parent !== actors) actors.add(orb)
      orb.visible = true
      orb.position.copy(flight(shot))
      orb.scale.setScalar(0.26 + Math.abs(orb.position.z) * 0.145)
      orb.rotation.z = seconds * 3
    }
    if (stage === 3) {
      const progress = travel * travel * (3 - 2 * travel)
      const bend = Math.max(0, (travel - 0.54) / 0.46)
      actors.position.lerpVectors(stops[stop], stops[stop + 1], progress)
      actors.rotation.y = turn * (stop + bend * bend * (3 - 2 * bend))
    } else {
      actors.position.set(0, 0, (stage === 2 ? 14 : 0) - [13, 14, 14][stage] * travel)
      actors.rotation.y = Math.sin(travel * Math.PI) * 0.16
    }
    camera.position.copy(actors.position)
    camera.position.y += 1.7
    camera.rotation.copy(actors.rotation)
    camera.updateMatrixWorld()
    for (const model of models) model.visible = false
    for (const e of enemies) {
      const model = models[e.boss ? 3 : e.lane + 1]
      if (model.parent !== actors) actors.add(model)
      model.visible = true
      const { position, scale } = project(e, stage, retreat)
      model.position.copy(position)
      model.position.y += Math.sin(seconds * 2 + e.lane) * 0.02
      model.rotation.y = -e.lane * 0.32 + Math.sin(seconds * 3) * 0.07
      model.scale.setScalar(scale)
      for (const mesh of model.children) {
        const material = (mesh as T.Mesh).material
        if (material instanceof T.MeshPhongMaterial)
          material.emissive.setHex(e.hit > 0 ? 0x3babac : e.elite ? 0x8e2233 : 0)
      }
    }
    for (const item of [...debris]) {
      if (item.age < 0) {
        item.age = 0
        continue
      }
      const step = effectStep
      const t = item.age + step / 2
      item.age += step
      item.body.children.forEach((piece, i) => {
        piece.position.x += Math.cos(i * 2.4) * step * 3
        piece.position.y += (Math.sin(i * 2.4) * 3 + 1 - 9 * t) * step
        piece.rotation.x += step * 6
        piece.scale.multiplyScalar(Math.exp(-step * 2.25))
      })
      if (item.age >= fragmentLife || item.stage !== stage) {
        item.body.removeFromParent()
        debris.splice(debris.indexOf(item), 1)
      }
    }
    renderer.render(scene, camera)
  }
  function screen(e: Enemy, stage: number, retreat: number) {
    const { position, scale, depth } = project(e, stage, retreat)
    const ndc = position.applyMatrix4(actors.matrixWorld).project(camera)
    return { x: 640 + logicalWidth * ndc.x / 2, y: 360 - logicalHeight * ndc.y / 2, size: (600 * scale) / depth }
  }
  return { frame, resize, canvas, screen, shatter, clearDebris, context }
}
