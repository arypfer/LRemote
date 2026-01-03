import sys
import json
import time
import threading

# Suppress pygame support prompt
import os
os.environ['PYGAME_HIDE_SUPPORT_PROMPT'] = "hide"

import pygame
from pynput.keyboard import Key, Controller as KeyboardController

# Globals
keyboard = KeyboardController()
mappings = {}
running = True

# Lightroom Shortcut Map (based on official Adobe documentation)
# https://helpx.adobe.com/lightroom-classic/help/keyboard-shortcuts.html
SHORTCUTS = {
    # Navigation
    'next_photo': Key.right,
    'prev_photo': Key.left,
    
    # Modules
    'dev_mode': 'd',
    'lib_mode': 'g',
    
    # Views
    'loupe_view': 'e',
    'compare_view': 'c',
    'survey_view': 'n',
    'full_screen': 'f',
    'lights_out': 'l',
    'info_overlay': 'i',
    'toggle_zoom': 'z',
    
    # Rating (1-5 stars)
    'rating_0': '0',
    'rating_1': '1',
    'rating_2': '2',
    'rating_3': '3',
    'rating_4': '4',
    'rating_5': '5',
    'rating_increase': ']',
    'rating_decrease': '[',
    
    # Color Labels (6-9)
    'label_red': '6',
    'label_yellow': '7',
    'label_green': '8',
    'label_blue': '9',
    
    # Flags
    'pick_flag': 'p',
    'reject_flag': 'x',
    'unflag': 'u',
    
    # Develop Tools
    'crop_tool': 'r',
    'spot_removal': 'q',
    'adjustment_brush': 'k',
    'graduated_filter': 'm',
    'white_balance': 'w',
    'grayscale': 'v',
    
    # Rotate
    'rotate_left': (Key.ctrl, '['),
    'rotate_right': (Key.ctrl, ']'),
    
    # Edit
    'edit_ps': (Key.ctrl, 'e'),
    'undo': (Key.ctrl, 'z'),
    'redo': (Key.ctrl, Key.shift, 'z'),
    'copy_settings': (Key.ctrl, Key.shift, 'c'),
    'paste_settings': (Key.ctrl, Key.shift, 'v'),
    'paste_prev': (Key.ctrl, Key.alt, 'v'),
    'auto_tone': (Key.ctrl, 'u'),
    'auto_white_balance': (Key.ctrl, Key.shift, 'u'),
    'reset_all': (Key.ctrl, Key.shift, 'r'),
    'sync_settings': (Key.ctrl, Key.shift, 's'),
    
    # Zoom
    'zoom_in': (Key.ctrl, '='),
    'zoom_out': (Key.ctrl, '-'),
    
    # Quick Collection
    'add_quick_collection': 'b',
    'show_quick_collection': (Key.ctrl, 'b'),
    
    # Stacks
    'toggle_stack': 's',
    'group_stack': (Key.ctrl, 'g'),
    
    # Before/After
    'before_after_lr': 'y',
    'before_after_tb': (Key.alt, 'y'),
    'before_after_split': (Key.shift, 'y'),
    'before_only': '\\',
    
    # Clipping
    'show_clipping': 'j',
    
    # Panels
    'toggle_panels': Key.tab,
    'toggle_all_panels': (Key.shift, Key.tab),
    'toggle_toolbar': 't',
    
    # Filter
    'toggle_filter': (Key.ctrl, 'l'),
    'show_filter_bar': '\\',
    
    # Delete
    'delete_photo': Key.backspace,
    'delete_rejected': (Key.ctrl, Key.backspace)
}

def log(msg, type='status'):
    print(json.dumps({"type": type, "message": msg}), flush=True)

def send_button_press(btn_id):
    print(json.dumps({"type": "button_press", "button": btn_id}), flush=True)

def send_connection_status(connected):
    print(json.dumps({"type": "connection_change", "connected": connected}), flush=True)

def send_action_executed(action_id):
    print(json.dumps({"type": "action_executed", "action": action_id}), flush=True)

def execute_action(action_id):
    if action_id not in SHORTCUTS:
        return
    
    cmd = SHORTCUTS[action_id]
    
    try:
        if isinstance(cmd, tuple):
            # Handle modifiers: e.g. (Key.ctrl, 'z')
            # Press all modifiers
            modifiers = cmd[:-1]
            key = cmd[-1]
            
            for mod in modifiers:
                keyboard.press(mod)
            
            keyboard.press(key)
            keyboard.release(key)
            
            for mod in reversed(modifiers):
                keyboard.release(mod)
        else:
            # Single key
            keyboard.press(cmd)
            keyboard.release(cmd)
        
        # Send feedback to UI
        send_action_executed(action_id)
    except Exception as e:
        log(f"Error executing {action_id}: {str(e)}", "error")

# Track axis states to detect trigger presses
axis_states = {}
AXIS_THRESHOLD = 0.5  # Threshold for considering an axis "pressed"

# Hat direction to button ID mapping
# Hat returns (x, y) where x: -1=left, 1=right, y: -1=down, 1=up
HAT_BUTTON_MAP = {
    (0, 1): 'hat_up',
    (0, -1): 'hat_down',
    (-1, 0): 'hat_left',
    (1, 0): 'hat_right',
    (1, 1): 'hat_up_right',
    (-1, 1): 'hat_up_left',
    (1, -1): 'hat_down_right',
    (-1, -1): 'hat_down_left',
}

def input_loop():
    global running, mappings, axis_states
    
    pygame.init()
    pygame.joystick.init()
    
    joystick = None
    
    log("Backend started. Waiting for controller...")
    
    while running:
        # Check for device connection/disconnection
        if pygame.joystick.get_count() > 0 and joystick is None:
            joystick = pygame.joystick.Joystick(0)
            joystick.init()
            send_connection_status(True)
            
            # Log controller info for debugging
            num_buttons = joystick.get_numbuttons()
            num_axes = joystick.get_numaxes()
            num_hats = joystick.get_numhats()
            log(f"Connected to {joystick.get_name()}")
            log(f"Controller has {num_buttons} buttons, {num_axes} axes, {num_hats} hats")
            
            # Initialize axis states
            axis_states = {i: 0 for i in range(num_axes)}
            
        elif pygame.joystick.get_count() == 0 and joystick is not None:
            joystick = None
            send_connection_status(False)
            log("Controller disconnected")
            axis_states = {}
            
        # Process events
        for event in pygame.event.get():
            if event.type == pygame.JOYBUTTONDOWN:
                btn_id = event.button
                send_button_press(btn_id)
                
                # Check mapping
                if str(btn_id) in mappings:
                    action = mappings[str(btn_id)]
                    if action != 'none':
                        execute_action(action)
            
            # Handle hat (D-pad) events
            elif event.type == pygame.JOYHATMOTION:
                hat_value = event.value  # (x, y) tuple
                if hat_value != (0, 0) and hat_value in HAT_BUTTON_MAP:
                    hat_btn = HAT_BUTTON_MAP[hat_value]
                    send_button_press(hat_btn)
                    
                    # Check mapping
                    if hat_btn in mappings:
                        action = mappings[hat_btn]
                        if action != 'none':
                            execute_action(action)
            
            # Handle axis (trigger/stick) events
            elif event.type == pygame.JOYAXISMOTION:
                axis_id = event.axis
                value = event.value
                prev_value = axis_states.get(axis_id, 0)
                
                # Check positive threshold (triggers, stick right/down)
                was_pos = prev_value > AXIS_THRESHOLD
                is_pos = value > AXIS_THRESHOLD
                
                if is_pos and not was_pos:
                    axis_btn = f"axis_{axis_id}"
                    send_button_press(axis_btn)
                    
                    if axis_btn in mappings:
                        action = mappings[axis_btn]
                        if action != 'none':
                            execute_action(action)
                
                # Check negative threshold (stick left/up)
                was_neg = prev_value < -AXIS_THRESHOLD
                is_neg = value < -AXIS_THRESHOLD
                
                if is_neg and not was_neg:
                    axis_btn = f"axis_{axis_id}_neg"
                    send_button_press(axis_btn)
                    
                    if axis_btn in mappings:
                        action = mappings[axis_btn]
                        if action != 'none':
                            execute_action(action)
                
                axis_states[axis_id] = value
                        
        time.sleep(0.01) # Avoid high CPU usage

def read_stdin():
    global mappings, running
    while running:
        try:
            line = sys.stdin.readline()
            if not line:
                # EOF reached, parent process probably died
                running = False
                break
            
            line = line.strip()
            if not line:
                continue
                
            data = json.loads(line)
            if data.get('type') == 'mapping_update':
                mappings = data.get('data', {})
                log(f"Mappings updated: {len(mappings)} buttons mapped")
                
        except json.JSONDecodeError as e:
            log(f"JSON decode error: {str(e)}", "error")
        except Exception as e:
            log(f"Error reading stdin: {str(e)}", "error")

if __name__ == "__main__":
    # Start input reading thread
    input_thread = threading.Thread(target=read_stdin, daemon=True)
    input_thread.start()
    
    try:
        input_loop()
    except KeyboardInterrupt:
        running = False
