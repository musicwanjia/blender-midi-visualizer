import { Midi } from "@tonejs/midi";

export const generateBlenderScript = (midiData: ArrayBuffer): string => {
  const midi = new Midi(midiData);
  const notes: { time: number; pitch: number; duration: number }[] = [];

  midi.tracks.forEach((track) => {
    track.notes.forEach((note) => {
      notes.push({
        time: note.time,
        pitch: note.midi,
        duration: note.duration,
      });
    });
  });

  // Sort notes by time
  notes.sort((a, b) => a.time - b.time);

  const notesJson = JSON.stringify(notes);

  return `
import bpy
import json
import math

# --- 配置参数 ---
NOTES_DATA = ${notesJson}
BOUNCE_HEIGHT_FACTOR = 0.8
TRAIL_LENGTH = 2.0
FPS = 30
TIME_SCALE = 8.0  # 控制水平间距
PITCH_SCALE = 0.4 # 控制音高垂直间距

def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    # 清理材质和曲线
    for m in bpy.data.materials: bpy.data.materials.remove(m)
    for c in bpy.data.curves: bpy.data.curves.remove(c)

def setup_compositor():
    # 设置合成节点以产生发光(Glare)效果
    bpy.context.scene.use_nodes = True
    tree = bpy.context.scene.node_tree
    for n in tree.nodes: tree.nodes.remove(n)
    
    render_layers = tree.nodes.new('CompositorNodeRLayers')
    glare = tree.nodes.new('CompositorNodeGlare')
    glare.glare_type = 'FOG_GLOW'
    glare.size = 9
    glare.threshold = 0.1
    
    composite = tree.nodes.new('CompositorNodeComposite')
    
    tree.links.new(render_layers.outputs['Image'], glare.inputs['Image'])
    tree.links.new(glare.outputs['Image'], composite.inputs['Image'])

def create_materials():
    # 1. 强发光材质 (小球/拖尾)
    mat_emit = bpy.data.materials.new(name="Glow_Material")
    mat_emit.use_nodes = True
    nodes = mat_emit.node_tree.nodes
    nodes.clear()
    node_emit = nodes.new(type='ShaderNodeEmission')
    node_emit.inputs[0].default_value = (0.1, 0.8, 1.0, 1)  # 青蓝色发光
    node_emit.inputs[1].default_value = 50.0 # 极高强度
    node_output = nodes.new(type='ShaderNodeOutputMaterial')
    mat_emit.node_tree.links.new(node_emit.outputs[0], node_output.inputs[0])

    # 2. 音符点材质
    mat_note = bpy.data.materials.new(name="Note_Material")
    mat_note.use_nodes = True
    nodes = mat_note.node_tree.nodes
    nodes.clear()
    node_emit = nodes.new(type='ShaderNodeEmission')
    node_emit.inputs[0].default_value = (0.1, 0.8, 1.0, 1)
    node_emit.inputs[1].default_value = 5.0
    node_output = nodes.new(type='ShaderNodeOutputMaterial')
    mat_note.node_tree.links.new(node_emit.outputs[0], node_output.inputs[0])

    # 3. 黑色反射地面
    mat_floor = bpy.data.materials.new(name="Floor_Material")
    mat_floor.use_nodes = True
    nodes = mat_floor.node_tree.nodes
    nodes.clear()
    node_pbr = nodes.new(type='ShaderNodeBsdfPrincipled')
    node_pbr.inputs['Base Color'].default_value = (0.01, 0.01, 0.01, 1)
    node_pbr.inputs['Roughness'].default_value = 0.05
    node_pbr.inputs['Metallic'].default_value = 0.9
    node_output = nodes.new(type='ShaderNodeOutputMaterial')
    mat_floor.node_tree.links.new(node_pbr.outputs[0], node_output.inputs[0])
    
    return mat_emit, mat_note, mat_floor

def create_environment(mat_floor):
    # 创建无限大地面
    bpy.ops.mesh.primitive_plane_add(size=1000, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.data.materials.append(mat_floor)
    
    # 设置世界背景为纯黑
    bpy.data.worlds["World"].node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)

def create_note_markers(notes, mat_note):
    for n in notes:
        x = n['time'] * TIME_SCALE
        y = (n['pitch'] - 60) * PITCH_SCALE
        bpy.ops.mesh.primitive_cylinder_add(radius=0.15, depth=0.02, location=(x, y, 0.01))
        marker = bpy.context.active_object
        marker.data.materials.append(mat_note)

def setup_bounce_curve(notes):
    curve_data = bpy.data.curves.new('BouncePath', type='CURVE')
    curve_data.dimensions = '3D'
    curve_obj = bpy.data.objects.new('BouncePathObject', curve_data)
    bpy.context.collection.objects.link(curve_obj)
    
    spline = curve_data.splines.new('BEZIER')
    
    points = []
    for i in range(len(notes)):
        n = notes[i]
        curr_x = n['time'] * TIME_SCALE
        curr_y = (n['pitch'] - 60) * PITCH_SCALE
        points.append((curr_x, curr_y, 0))
        
        if i < len(notes) - 1:
            next_n = notes[i+1]
            next_x = next_n['time'] * TIME_SCALE
            next_y = (next_n['pitch'] - 60) * PITCH_SCALE
            
            dist = math.sqrt((next_x - curr_x)**2 + (next_y - curr_y)**2)
            mid_x = (curr_x + next_x) / 2
            mid_y = (curr_y + next_y) / 2
            mid_z = dist * BOUNCE_HEIGHT_FACTOR
            points.append((mid_x, mid_y, mid_z))

    spline.bezier_points.add(len(points) - 1)
    for i, p in enumerate(points):
        bp = spline.bezier_points[i]
        bp.co = p
        bp.handle_left_type = 'AUTO'
        bp.handle_right_type = 'AUTO'
        
    return curve_obj

def create_glowing_projectile(mat_emit):
    # 创建一个尖头的拖尾物体 (类似视频中的效果)
    # 使用一个拉长的球体，并应用缩放
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, segments=32, ring_count=16)
    obj = bpy.context.active_object
    obj.name = "GlowingProjectile"
    
    # 拉长它
    obj.scale[0] = 4.0 # X轴拉长
    obj.scale[1] = 0.5
    obj.scale[2] = 0.5
    bpy.ops.object.transform_apply(scale=True)
    
    obj.data.materials.append(mat_emit)
    return obj

def animate_workflow(projectile, curve_obj, notes):
    # 1. 让物体跟随曲线
    mod = projectile.modifiers.new(name="FollowCurve", type='CURVE')
    mod.object = curve_obj
    mod.deform_axis = 'POS_X'
    
    # 2. 设置动画关键帧
    # 我们通过移动物体的 X 坐标来让它沿着曲线滑动 (Curve修改器特性)
    start_time = notes[0]['time']
    end_time = notes[-1]['time']
    
    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = int(end_time * FPS) + 30
    
    for n in notes:
        frame = int(n['time'] * FPS)
        # 这里的 X 坐标需要对应曲线上的位置
        # 简单映射：物体的 X 坐标 = 曲线上的 X 坐标
        projectile.location.x = n['time'] * TIME_SCALE
        projectile.keyframe_insert(data_path="location", index=0, frame=frame)
        
    # 设置插值为线性，保证平滑
    for fcurve in projectile.animation_data.action.fcurves:
        for kp in fcurve.keyframe_points:
            kp.interpolation = 'LINEAR'

def main():
    clear_scene()
    setup_compositor()
    mat_emit, mat_note, mat_floor = create_materials()
    
    create_environment(mat_floor)
    create_note_markers(NOTES_DATA, mat_note)
    
    curve_obj = setup_bounce_curve(NOTES_DATA)
    projectile = create_glowing_projectile(mat_emit)
    
    animate_workflow(projectile, curve_obj, NOTES_DATA)
    
    # 相机动画：跟随小球
    bpy.ops.object.camera_add(location=(-5, -5, 5))
    cam = bpy.context.active_object
    bpy.context.scene.camera = cam
    cam.data.lens = 24 # 广角
    
    # 让相机约束看向小球
    constraint = cam.constraints.new(type='COPY_LOCATION')
    constraint.target = projectile
    constraint.use_offset = True
    
    # 自动切换到渲染视图
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            for space in area.spaces:
                if space.type == 'VIEW_3D':
                    space.shading.type = 'RENDERED'
                    break

main()
`;
};
