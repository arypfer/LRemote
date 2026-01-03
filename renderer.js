const { ipcRenderer } = require('electron');

// Smart label system - generates friendly names for any input
function getInputLabel(inputId, controllerType) {
    const id = String(inputId);
    
    // Button labels
    const buttonLabels = {
        xbox: { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'Back', 7: 'Start', 8: 'L3', 9: 'R3', 10: 'Guide', 11: 'D-Up', 12: 'D-Down', 13: 'D-Left', 14: 'D-Right', 15: 'Share' },
        playstation: { 0: 'Cross', 1: 'Circle', 2: 'Square', 3: 'Triangle', 4: 'L1', 5: 'R1', 6: 'Select', 7: 'Start', 8: 'L3', 9: 'R3', 10: 'PS', 11: 'D-Up', 12: 'D-Down', 13: 'D-Left', 14: 'D-Right', 15: 'Touchpad' }
    };
    
    // Axis labels
    const axisLabels = {
        xbox: { 'axis_0': 'L-Stick →', 'axis_0_neg': 'L-Stick ←', 'axis_1': 'L-Stick ↓', 'axis_1_neg': 'L-Stick ↑', 'axis_2': 'LT', 'axis_3': 'R-Stick →', 'axis_3_neg': 'R-Stick ←', 'axis_4': 'R-Stick ↓', 'axis_4_neg': 'R-Stick ↑', 'axis_5': 'RT' },
        playstation: { 'axis_0': 'L-Stick →', 'axis_0_neg': 'L-Stick ←', 'axis_1': 'L-Stick ↓', 'axis_1_neg': 'L-Stick ↑', 'axis_2': 'L2', 'axis_3': 'R-Stick →', 'axis_3_neg': 'R-Stick ←', 'axis_4': 'R-Stick ↓', 'axis_4_neg': 'R-Stick ↑', 'axis_5': 'R2' }
    };
    
    // Hat labels
    const hatLabels = { 'hat_up': 'D-Pad ↑', 'hat_down': 'D-Pad ↓', 'hat_left': 'D-Pad ←', 'hat_right': 'D-Pad →', 'hat_up_left': 'D-Pad ↖', 'hat_up_right': 'D-Pad ↗', 'hat_down_left': 'D-Pad ↙', 'hat_down_right': 'D-Pad ↘' };
    
    // Check hat
    if (id.startsWith('hat_')) {
        return hatLabels[id] || id;
    }
    
    // Check axis
    if (id.startsWith('axis_')) {
        return axisLabels[controllerType]?.[id] || id.replace('axis_', 'Axis ').replace('_neg', ' -');
    }
    
    // Check numeric button
    const numId = parseInt(id);
    if (!isNaN(numId)) {
        const label = buttonLabels[controllerType]?.[numId];
        return label || `Button ${numId}`;
    }
    
    return id;
}

const LIGHTROOM_ACTIONS = [
    {
        label: 'Navigation',
        options: [
            { id: 'next_photo', label: 'Next Photo (→)' },
            { id: 'prev_photo', label: 'Previous Photo (←)' },
            { id: 'dev_mode', label: 'Develop Module (D)' },
            { id: 'lib_mode', label: 'Library Grid (G)' }
        ]
    },
    {
        label: 'Flags',
        options: [
            { id: 'pick_flag', label: 'Pick Flag (P)' },
            { id: 'reject_flag', label: 'Reject Flag (X)' },
            { id: 'unflag', label: 'Unflag (U)' }
        ]
    },
    {
        label: 'Star Rating',
        options: [
            { id: 'rating_0', label: 'Remove Rating (0)' },
            { id: 'rating_1', label: '1 Star (1)' },
            { id: 'rating_2', label: '2 Stars (2)' },
            { id: 'rating_3', label: '3 Stars (3)' },
            { id: 'rating_4', label: '4 Stars (4)' },
            { id: 'rating_5', label: '5 Stars (5)' },
            { id: 'rating_increase', label: 'Increase Rating (])' },
            { id: 'rating_decrease', label: 'Decrease Rating ([)' }
        ]
    },
    {
        label: 'Color Labels',
        options: [
            { id: 'label_red', label: 'Red Label (6)' },
            { id: 'label_yellow', label: 'Yellow Label (7)' },
            { id: 'label_green', label: 'Green Label (8)' },
            { id: 'label_blue', label: 'Blue Label (9)' }
        ]
    },
    {
        label: 'Develop Tools',
        options: [
            { id: 'crop_tool', label: 'Crop Tool (R)' },
            { id: 'spot_removal', label: 'Spot Removal (Q)' },
            { id: 'adjustment_brush', label: 'Adjustment Brush (K)' },
            { id: 'graduated_filter', label: 'Graduated Filter (M)' },
            { id: 'white_balance', label: 'White Balance (W)' },
            { id: 'grayscale', label: 'Convert to Grayscale (V)' }
        ]
    },
    {
        label: 'Edit Actions',
        options: [
            { id: 'undo', label: 'Undo (Ctrl+Z)' },
            { id: 'redo', label: 'Redo (Ctrl+Shift+Z)' },
            { id: 'copy_settings', label: 'Copy Settings (Ctrl+Shift+C)' },
            { id: 'paste_settings', label: 'Paste Settings (Ctrl+Shift+V)' },
            { id: 'paste_prev', label: 'Paste from Previous (Ctrl+Alt+V)' },
            { id: 'auto_tone', label: 'Auto Tone (Ctrl+U)' },
            { id: 'auto_white_balance', label: 'Auto White Balance (Ctrl+Shift+U)' },
            { id: 'reset_all', label: 'Reset All Settings (Ctrl+Shift+R)' },
            { id: 'sync_settings', label: 'Sync Settings (Ctrl+Shift+S)' },
            { id: 'rotate_left', label: 'Rotate Left (Ctrl+[)' },
            { id: 'rotate_right', label: 'Rotate Right (Ctrl+])' },
            { id: 'edit_ps', label: 'Edit in Photoshop (Ctrl+E)' }
        ]
    },
    {
        label: 'View',
        options: [
            { id: 'loupe_view', label: 'Loupe View (E)' },
            { id: 'compare_view', label: 'Compare View (C)' },
            { id: 'survey_view', label: 'Survey View (N)' },
            { id: 'full_screen', label: 'Cycle Screen Modes (F)' },
            { id: 'lights_out', label: 'Lights Out (L)' },
            { id: 'info_overlay', label: 'Cycle Info Overlay (I)' },
            { id: 'toggle_zoom', label: 'Toggle Zoom (Z)' },
            { id: 'zoom_in', label: 'Zoom In (Ctrl+=)' },
            { id: 'zoom_out', label: 'Zoom Out (Ctrl+-)' },
            { id: 'show_clipping', label: 'Show Clipping (J)' }
        ]
    },
    {
        label: 'Before/After',
        options: [
            { id: 'before_after_lr', label: 'Before/After Left/Right (Y)' },
            { id: 'before_after_tb', label: 'Before/After Top/Bottom (Alt+Y)' },
            { id: 'before_after_split', label: 'Before/After Split (Shift+Y)' },
            { id: 'before_only', label: 'Before Only (\\)' }
        ]
    },
    {
        label: 'Collections & Stacks',
        options: [
            { id: 'add_quick_collection', label: 'Add to Quick Collection (B)' },
            { id: 'show_quick_collection', label: 'Show Quick Collection (Ctrl+B)' },
            { id: 'toggle_stack', label: 'Toggle Stack (S)' },
            { id: 'group_stack', label: 'Group into Stack (Ctrl+G)' }
        ]
    },
    {
        label: 'Panels & Filter',
        options: [
            { id: 'toggle_panels', label: 'Toggle Side Panels (Tab)' },
            { id: 'toggle_all_panels', label: 'Toggle All Panels (Shift+Tab)' },
            { id: 'toggle_toolbar', label: 'Toggle Toolbar (T)' },
            { id: 'toggle_filter', label: 'Toggle Filters (Ctrl+L)' },
            { id: 'show_filter_bar', label: 'Show/Hide Filter Bar (\\)' }
        ]
    },
    {
        label: 'Delete',
        options: [
            { id: 'delete_photo', label: 'Delete Photo (Backspace)' },
            { id: 'delete_rejected', label: 'Delete Rejected (Ctrl+Backspace)' }
        ]
    }
];

// Preset configurations for quick setup
const PRESETS = {
    culling: {
        name: 'Photo Culling',
        desc: 'Navigate, flag, and rate photos quickly',
        mappings: {
            '0': 'pick_flag', '1': 'reject_flag', '2': 'unflag', '3': 'next_photo',
            'axis_0': 'next_photo', 'axis_0_neg': 'prev_photo',
            'hat_right': 'next_photo', 'hat_left': 'prev_photo',
            'hat_up': 'rating_increase', 'hat_down': 'rating_decrease',
            '4': 'rating_decrease', '5': 'rating_increase'
        }
    },
    develop: {
        name: 'Develop Mode', 
        desc: 'Tools for editing in Develop module',
        mappings: {
            '0': 'undo', '1': 'redo', '2': 'crop_tool', '3': 'before_after_lr',
            '4': 'copy_settings', '5': 'paste_settings',
            'hat_right': 'next_photo', 'hat_left': 'prev_photo',
            '6': 'lib_mode', '7': 'toggle_zoom'
        }
    }
};

function App() {
    const [connected, setConnected] = React.useState(false);
    const [mappings, setMappings] = React.useState({});
    const [lastLog, setLastLog] = React.useState("Connect your controller to get started");
    const [pressedButtons, setPressedButtons] = React.useState({});
    const [detectedInputs, setDetectedInputs] = React.useState(() => {
        const saved = localStorage.getItem('lremote_detected_inputs');
        return saved ? JSON.parse(saved) : [];
    });
    const [controllerType, setControllerType] = React.useState(() => {
        return localStorage.getItem('lremote_controller_type') || 'xbox';
    });
    const [showPresets, setShowPresets] = React.useState(false);
    const [showSettings, setShowSettings] = React.useState(false);
    const [showProfiles, setShowProfiles] = React.useState(false);
    const [showOnboarding, setShowOnboarding] = React.useState(() => {
        return !localStorage.getItem('lremote_onboarding_complete');
    });
    const [lastPressed, setLastPressed] = React.useState(null);
    const [viewMode, setViewMode] = React.useState('all');
    const [toast, setToast] = React.useState(null);
    const [settings, setSettings] = React.useState({
        startMinimized: false,
        startWithWindows: false,
        globalHotkey: 'Ctrl+Shift+L'
    });
    const [profiles, setProfiles] = React.useState(() => {
        const saved = localStorage.getItem('lremote_profiles');
        return saved ? JSON.parse(saved) : [];
    });
    const timeoutRefs = React.useRef({});
    const listRef = React.useRef({});
    const toastTimeoutRef = React.useRef(null);
    
    // Show toast notification
    const showToast = (message, type = 'success') => {
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        setToast({ message, type });
        toastTimeoutRef.current = setTimeout(() => setToast(null), 2000);
    };
    
    // Complete onboarding
    const completeOnboarding = () => {
        localStorage.setItem('lremote_onboarding_complete', 'true');
        setShowOnboarding(false);
    };
    
    // Save current mappings as profile
    const saveProfile = (name) => {
        const newProfile = {
            id: Date.now().toString(),
            name,
            mappings: { ...mappings },
            detectedInputs: [...detectedInputs],
            createdAt: new Date().toISOString()
        };
        const updated = [...profiles, newProfile];
        setProfiles(updated);
        localStorage.setItem('lremote_profiles', JSON.stringify(updated));
        showToast(`Profile "${name}" saved`);
        setShowProfiles(false);
    };
    
    // Load profile
    const loadProfile = (profile) => {
        setMappings(profile.mappings);
        setDetectedInputs(profile.detectedInputs);
        localStorage.setItem('lremote_mappings', JSON.stringify(profile.mappings));
        localStorage.setItem('lremote_detected_inputs', JSON.stringify(profile.detectedInputs));
        ipcRenderer.send('update-mapping', profile.mappings);
        showToast(`Loaded "${profile.name}"`);
        setShowProfiles(false);
    };
    
    // Delete profile
    const deleteProfile = (id) => {
        const updated = profiles.filter(p => p.id !== id);
        setProfiles(updated);
        localStorage.setItem('lremote_profiles', JSON.stringify(updated));
    };
    
    // Export mappings
    const exportMappings = () => {
        ipcRenderer.send('export-mappings', { mappings, detectedInputs, controllerType });
    };
    
    // Import mappings
    const importMappings = () => {
        ipcRenderer.send('import-mappings');
    };

    const toggleControllerType = () => {
        const newType = controllerType === 'xbox' ? 'playstation' : 'xbox';
        setControllerType(newType);
        localStorage.setItem('lremote_controller_type', newType);
    };
    
    const clearAllMappings = () => {
        if (confirm('Clear all button mappings?')) {
            const emptyMappings = {};
            setMappings(emptyMappings);
            localStorage.setItem('lremote_mappings', JSON.stringify(emptyMappings));
            ipcRenderer.send('update-mapping', emptyMappings);
        }
    };
    
    const resetDetectedInputs = () => {
        if (confirm('Reset detected inputs? You will need to press buttons again to detect them.')) {
            setDetectedInputs([]);
            localStorage.setItem('lremote_detected_inputs', JSON.stringify([]));
        }
    };
    
    const applyPreset = (presetKey) => {
        const preset = PRESETS[presetKey];
        if (!preset) return;
        
        const newMappings = { ...mappings, ...preset.mappings };
        setMappings(newMappings);
        localStorage.setItem('lremote_mappings', JSON.stringify(newMappings));
        ipcRenderer.send('update-mapping', newMappings);
        setShowPresets(false);
        setLastLog(`Applied preset: ${preset.name}`);
    };
    
    // Filter inputs based on view mode
    const getFilteredInputs = () => {
        if (viewMode === 'configured') {
            return detectedInputs.filter(id => mappings[id] && mappings[id] !== 'none');
        } else if (viewMode === 'unmapped') {
            return detectedInputs.filter(id => !mappings[id] || mappings[id] === 'none');
        }
        return detectedInputs;
    };
    
    // Sort inputs: configured first, then by type
    const getSortedInputs = () => {
        const filtered = getFilteredInputs();
        return filtered.sort((a, b) => {
            const aConfigured = mappings[a] && mappings[a] !== 'none';
            const bConfigured = mappings[b] && mappings[b] !== 'none';
            if (aConfigured && !bConfigured) return -1;
            if (!aConfigured && bConfigured) return 1;
            return 0;
        });
    };

    React.useEffect(() => {
        // Load saved mappings
        const savedMappings = localStorage.getItem('lremote_mappings');
        if (savedMappings) {
            try {
                const parsed = JSON.parse(savedMappings);
                setMappings(parsed);
                setTimeout(() => {
                    ipcRenderer.send('update-mapping', parsed);
                }, 1000);
            } catch (e) {
                console.error("Failed to parse saved mappings", e);
            }
        }
        
        // Request settings from main process
        ipcRenderer.send('get-settings');

        // Listen for IPC messages from main process
        ipcRenderer.on('python-data', (event, message) => {
            handlePythonMessage(message);
        });
        
        // Settings response
        ipcRenderer.on('settings-data', (event, data) => {
            setSettings(data);
        });
        
        // Import complete
        ipcRenderer.on('import-complete', (event, data) => {
            if (data.mappings) setMappings(data.mappings);
            if (data.detectedInputs) setDetectedInputs(data.detectedInputs);
            if (data.controllerType) setControllerType(data.controllerType);
            localStorage.setItem('lremote_mappings', JSON.stringify(data.mappings || {}));
            localStorage.setItem('lremote_detected_inputs', JSON.stringify(data.detectedInputs || []));
            ipcRenderer.send('update-mapping', data.mappings || {});
            showToast('Mappings imported successfully');
        });
        
        ipcRenderer.on('export-complete', () => {
            showToast('Mappings exported successfully');
        });
        
        ipcRenderer.on('import-error', (event, error) => {
            showToast(error, 'error');
        });

        return () => {
            ipcRenderer.removeAllListeners('python-data');
            ipcRenderer.removeAllListeners('settings-data');
            ipcRenderer.removeAllListeners('import-complete');
            ipcRenderer.removeAllListeners('export-complete');
            ipcRenderer.removeAllListeners('import-error');
        };
    }, []);

    const handlePythonMessage = React.useCallback((msg) => {
        if (msg.type === 'status') {
            setLastLog(msg.message);
        } else if (msg.type === 'connection_change') {
            setConnected(msg.connected);
            setLastLog(msg.connected ? "Controller connected! Press buttons to detect them." : "Controller disconnected.");
            // Update tray icon
            ipcRenderer.send('connection-status', msg.connected);
        } else if (msg.type === 'action_executed') {
            // Show toast when action is executed
            const actionLabel = getActionLabel(msg.action);
            if (actionLabel) {
                showToast(`${actionLabel} ✓`, 'success');
            }
        } else if (msg.type === 'button_press') {
            const btnId = String(msg.button);
            
            // Auto-detect: Add to detected inputs if not already there
            setDetectedInputs(prev => {
                if (!prev.includes(btnId)) {
                    const updated = [...prev, btnId];
                    localStorage.setItem('lremote_detected_inputs', JSON.stringify(updated));
                    return updated;
                }
                return prev;
            });
            
            // Track last pressed for UI feedback
            setLastPressed(btnId);
            setLastLog(`Detected: ${getInputLabel(btnId, controllerType)}`);
            
            // Visual feedback
            if (timeoutRefs.current[btnId]) {
                clearTimeout(timeoutRefs.current[btnId]);
            }
            
            setPressedButtons(prev => ({ ...prev, [btnId]: true }));
            
            timeoutRefs.current[btnId] = setTimeout(() => {
                setPressedButtons(prev => {
                    const newState = { ...prev };
                    delete newState[btnId];
                    return newState;
                });
                delete timeoutRefs.current[btnId];
            }, 300);
        }
    }, [controllerType]);

    const handleMappingChange = (btnId, actionId) => {
        const newMappings = { ...mappings, [btnId]: actionId };
        setMappings(newMappings);
        localStorage.setItem('lremote_mappings', JSON.stringify(newMappings));
        
        // Send update to backend
        ipcRenderer.send('update-mapping', newMappings);
    };

    // Helper to check if a button is pressed (handles both number and string keys)
    const isPressed = (pressedMap, id) => {
        return pressedMap[id] || pressedMap[String(id)] || false;
    };
    
    const ControllerSVG = ({ pressedMap }) => (
        <svg viewBox="0 0 400 240" style={{ width: '100%', height: '100%', maxWidth: '320px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }}>
            <defs>
                <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#2d2d30', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: '#1e1e1e', stopOpacity: 1 }} />
                </linearGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            
            {/* Main Body Outline - Technical Shape */}
            <path d="M 80,60 L 320,60 L 350,110 C 350,110 360,160 330,210 L 290,210 L 270,180 L 130,180 L 110,210 L 70,210 C 40,160 50,110 50,110 Z" 
                  fill="url(#bodyGradient)" stroke="#444" strokeWidth="1.5" />
            
            {/* Grip Accents */}
            <path d="M 50,110 C 50,110 40,160 70,210" fill="none" stroke="#555" strokeWidth="1" opacity="0.5" />
            <path d="M 350,110 C 350,110 360,160 330,210" fill="none" stroke="#555" strokeWidth="1" opacity="0.5" />

            {/* D-Pad (Cross) - uses hat_* IDs */}
            <g transform="translate(100, 100)">
                <path d="M 0,-15 L 10,-15 L 10,-5 L 20,-5 L 20,5 L 10,5 L 10,15 L 0,15 L 0,5 L -10,5 L -10,-5 L 0,-5 Z" 
                      fill="#222" stroke="#333" strokeWidth="1" />
                {/* D-Pad Up */}
                <rect x="-4" y="-14" width="8" height="8" fill={pressedMap['hat_up'] ? '#2680eb' : 'none'} fillOpacity="0.6" stroke={pressedMap['hat_up'] ? '#2680eb' : 'none'} strokeWidth="1" filter={pressedMap['hat_up'] ? 'url(#glow)' : ''} />
                {/* D-Pad Down */}
                <rect x="-4" y="6" width="8" height="8" fill={pressedMap['hat_down'] ? '#2680eb' : 'none'} fillOpacity="0.6" stroke={pressedMap['hat_down'] ? '#2680eb' : 'none'} strokeWidth="1" filter={pressedMap['hat_down'] ? 'url(#glow)' : ''} />
                {/* D-Pad Left */}
                <rect x="-19" y="-4" width="8" height="8" fill={pressedMap['hat_left'] ? '#2680eb' : 'none'} fillOpacity="0.6" stroke={pressedMap['hat_left'] ? '#2680eb' : 'none'} strokeWidth="1" filter={pressedMap['hat_left'] ? 'url(#glow)' : ''} />
                {/* D-Pad Right */}
                <rect x="11" y="-4" width="8" height="8" fill={pressedMap['hat_right'] ? '#2680eb' : 'none'} fillOpacity="0.6" stroke={pressedMap['hat_right'] ? '#2680eb' : 'none'} strokeWidth="1" filter={pressedMap['hat_right'] ? 'url(#glow)' : ''} />
            </g>

            {/* Left Stick - with direction indicators */}
            <g transform="translate(140, 140)">
                <circle cx="0" cy="0" r="22" fill="none" stroke="#333" strokeWidth="1" />
                <circle cx="0" cy="0" r="18" fill="#181818" stroke="#000" />
                {/* L3 Highlight (Button 8) */}
                <circle cx="0" cy="0" r="16" fill={isPressed(pressedMap, 8) ? '#2680eb' : 'none'} fillOpacity="0.8" stroke={isPressed(pressedMap, 8) ? '#2680eb' : 'none'} strokeWidth="2" filter={isPressed(pressedMap, 8) ? 'url(#glow)' : ''} />
                {/* Stick direction indicators */}
                <circle cx="0" cy="-8" r="3" fill={pressedMap['axis_1_neg'] ? '#2680eb' : '#333'} /> {/* Up */}
                <circle cx="0" cy="8" r="3" fill={pressedMap['axis_1'] ? '#2680eb' : '#333'} /> {/* Down */}
                <circle cx="-8" cy="0" r="3" fill={pressedMap['axis_0_neg'] ? '#2680eb' : '#333'} /> {/* Left */}
                <circle cx="8" cy="0" r="3" fill={pressedMap['axis_0'] ? '#2680eb' : '#333'} /> {/* Right */}
            </g>

            {/* Right Stick - with direction indicators */}
            <g transform="translate(260, 140)">
                <circle cx="0" cy="0" r="22" fill="none" stroke="#333" strokeWidth="1" />
                <circle cx="0" cy="0" r="18" fill="#181818" stroke="#000" />
                {/* R3 Highlight (Button 9) */}
                <circle cx="0" cy="0" r="16" fill={isPressed(pressedMap, 9) ? '#2680eb' : 'none'} fillOpacity="0.8" stroke={isPressed(pressedMap, 9) ? '#2680eb' : 'none'} strokeWidth="2" filter={isPressed(pressedMap, 9) ? 'url(#glow)' : ''} />
                {/* Stick direction indicators */}
                <circle cx="0" cy="-8" r="3" fill={pressedMap['axis_4_neg'] ? '#2680eb' : '#333'} /> {/* Up */}
                <circle cx="0" cy="8" r="3" fill={pressedMap['axis_4'] ? '#2680eb' : '#333'} /> {/* Down */}
                <circle cx="-8" cy="0" r="3" fill={pressedMap['axis_3_neg'] ? '#2680eb' : '#333'} /> {/* Left */}
                <circle cx="8" cy="0" r="3" fill={pressedMap['axis_3'] ? '#2680eb' : '#333'} /> {/* Right */}
            </g>

            {/* Face Buttons Group (ABXY) */}
            <g transform="translate(300, 100)">
                {/* A (Bottom) */}
                <circle cx="0" cy="20" r="9" fill={isPressed(pressedMap, 0) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" filter={isPressed(pressedMap, 0) ? 'url(#glow)' : ''} />
                {/* B (Right) */}
                <circle cx="20" cy="0" r="9" fill={isPressed(pressedMap, 1) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" filter={isPressed(pressedMap, 1) ? 'url(#glow)' : ''} />
                {/* X (Left) */}
                <circle cx="-20" cy="0" r="9" fill={isPressed(pressedMap, 2) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" filter={isPressed(pressedMap, 2) ? 'url(#glow)' : ''} />
                {/* Y (Top) */}
                <circle cx="0" cy="-20" r="9" fill={isPressed(pressedMap, 3) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" filter={isPressed(pressedMap, 3) ? 'url(#glow)' : ''} />
            </g>

            {/* Shoulder Buttons - Technical Rects */}
            {/* L1 */}
            <path d="M 80,50 L 120,50 L 120,40 L 85,40 L 80,45 Z" fill={isPressed(pressedMap, 4) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" />
            {/* R1 */}
            <path d="M 280,50 L 320,50 L 320,45 L 315,40 L 280,40 Z" fill={isPressed(pressedMap, 5) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" />
            
            {/* Trigger Buttons - use axis IDs for analog triggers */}
            {/* L2 (axis_2) */}
            <path d="M 85,32 L 115,32 L 115,26 L 88,26 L 85,29 Z" fill={pressedMap['axis_2'] ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" />
            {/* R2 (axis_5) */}
            <path d="M 285,32 L 315,32 L 312,26 L 285,26 L 285,29 Z" fill={pressedMap['axis_5'] ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" />

            {/* Center Buttons */}
            {/* Select (Button 6) */}
            <rect x="175" y="100" width="16" height="8" rx="2" fill={isPressed(pressedMap, 6) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" />
            {/* Start (Button 7) */}
            <rect x="209" y="100" width="16" height="8" rx="2" fill={isPressed(pressedMap, 7) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" />
            
            {/* Home Button (Button 10) */}
            <circle cx="200" cy="75" r="8" fill={isPressed(pressedMap, 10) ? '#2680eb' : '#222'} stroke="#333" strokeWidth="1" filter={isPressed(pressedMap, 10) ? 'url(#glow)' : ''} />
            
            {/* Connector Line (Decorative) */}
            <path d="M 195,60 L 205,60" stroke="#444" strokeWidth="2" />
            <circle cx="200" cy="60" r="3" fill="#333" />
        </svg>
    );

    // Get action label for display
    const getActionLabel = (actionId) => {
        if (!actionId || actionId === 'none') return null;
        for (const group of LIGHTROOM_ACTIONS) {
            const action = group.options.find(o => o.id === actionId);
            if (action) return action.label.split(' (')[0]; // Remove shortcut hint
        }
        return actionId;
    };
    
    // Count configured mappings
    const configuredCount = Object.values(mappings).filter(v => v && v !== 'none').length;

    return (
        <div className="container">
            <header className="app-header">
                <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                    <h1>LRemote</h1>
                    <span style={{fontSize:'10px', color:'#666'}}>v1.0.1</span>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                    <button 
                        className="controller-toggle"
                        onClick={toggleControllerType}
                        title="Switch controller labels"
                    >
                        {controllerType === 'xbox' ? 'Xbox' : 'PS'}
                    </button>
                    <div className={`status-pill ${connected ? 'connected' : 'disconnected'}`}>
                        {connected ? '● Connected' : '○ No Device'}
                    </div>
                </div>
            </header>
            
            <div className="visual-area">
                <ControllerSVG pressedMap={pressedButtons} />
                {lastPressed && (
                    <div className="last-pressed-badge">
                        {getInputLabel(lastPressed, controllerType)}
                    </div>
                )}
            </div>

            {/* Presets Panel */}
            {showPresets && (
                <div className="presets-overlay" onClick={() => setShowPresets(false)}>
                    <div className="presets-panel" onClick={e => e.stopPropagation()}>
                        <div className="presets-header">
                            <span>Quick Setup Presets</span>
                            <button className="close-btn" onClick={() => setShowPresets(false)}>×</button>
                        </div>
                        <div className="presets-list">
                            {Object.entries(PRESETS).map(([key, preset]) => (
                                <div key={key} className="preset-card" onClick={() => applyPreset(key)}>
                                    <div className="preset-name">{preset.name}</div>
                                    <div className="preset-desc">{preset.desc}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <div className="mapping-list">
                <div className="list-header">
                    <div className="header-tabs">
                        <button 
                            className={`tab-btn ${viewMode === 'all' ? 'active' : ''}`}
                            onClick={() => setViewMode('all')}
                        >
                            All ({detectedInputs.length})
                        </button>
                        <button 
                            className={`tab-btn ${viewMode === 'configured' ? 'active' : ''}`}
                            onClick={() => setViewMode('configured')}
                        >
                            Mapped ({configuredCount})
                        </button>
                        <button 
                            className={`tab-btn ${viewMode === 'unmapped' ? 'active' : ''}`}
                            onClick={() => setViewMode('unmapped')}
                        >
                            Unmapped ({detectedInputs.length - configuredCount})
                        </button>
                    </div>
                    <div style={{display:'flex', gap:'6px'}}>
                        <button className="header-btn preset-btn" onClick={() => setShowPresets(true)} title="Quick setup presets">
                            Presets
                        </button>
                        {detectedInputs.length > 0 && (
                            <button className="header-btn" onClick={resetDetectedInputs} title="Reset detected inputs">
                                Reset
                            </button>
                        )}
                    </div>
                </div>
                <div className="list-content" ref={listRef}>
                    {getSortedInputs().length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">No inputs</div>
                            <div className="empty-title">
                                {viewMode === 'all' ? 'No inputs detected yet' : 
                                 viewMode === 'configured' ? 'No mapped buttons' : 'All buttons are mapped!'}
                            </div>
                            <div className="empty-hint">
                                {viewMode === 'all' && (connected 
                                    ? "Press any button on your controller"
                                    : "Connect a controller to get started"
                                )}
                                {viewMode === 'configured' && "Map some buttons to see them here"}
                                {viewMode === 'unmapped' && "Great job! All detected buttons have actions"}
                            </div>
                        </div>
                    ) : (
                        getSortedInputs().map(btnId => {
                            const isConfigured = mappings[btnId] && mappings[btnId] !== 'none';
                            const actionLabel = getActionLabel(mappings[btnId]);
                            
                            return (
                                <div 
                                    key={btnId} 
                                    className={`mapping-row ${pressedButtons[btnId] ? 'active-row' : ''} ${isConfigured ? 'configured' : ''}`}
                                >
                                    <div className="btn-info">
                                        <div className="btn-label">
                                            <span className={`indicator ${pressedButtons[btnId] ? 'active' : ''}`}>●</span>
                                            {getInputLabel(btnId, controllerType)}
                                        </div>
                                        {isConfigured && (
                                            <div className="action-badge">→ {actionLabel}</div>
                                        )}
                                    </div>
                                    <div className="select-wrapper">
                                        <select 
                                            className={`action-select ${isConfigured ? 'has-value' : ''}`}
                                            value={mappings[btnId] || 'none'}
                                            onChange={(e) => handleMappingChange(btnId, e.target.value)}
                                        >
                                            <option value="none">— Select Action —</option>
                                            {LIGHTROOM_ACTIONS.map(group => (
                                                <optgroup key={group.label} label={group.label}>
                                                    {group.options.map(opt => (
                                                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                                                    ))}
                                                </optgroup>
                                            ))}
                                        </select>
                                    </div>
                                    {isConfigured && (
                                        <button 
                                            className="clear-btn"
                                            onClick={() => handleMappingChange(btnId, 'none')}
                                            title="Clear this mapping"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <div className="log-footer">
                <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                    <span>{lastLog}</span>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                    <button className="footer-btn" onClick={() => setShowProfiles(true)} title="Profiles">
                        Profiles
                    </button>
                    <button className="footer-btn" onClick={() => setShowSettings(true)} title="Settings">
                        Settings
                    </button>
                    {configuredCount > 0 && (
                        <span className="mapping-count">{configuredCount} mapped</span>
                    )}
                </div>
            </div>
            
            {/* Toast Notification */}
            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}
            
            {/* Settings Panel */}
            {showSettings && (
                <div className="presets-overlay" onClick={() => setShowSettings(false)}>
                    <div className="presets-panel settings-panel" onClick={e => e.stopPropagation()}>
                        <div className="presets-header">
                            <span>Settings</span>
                            <button className="close-btn" onClick={() => setShowSettings(false)}>×</button>
                        </div>
                        <div className="settings-content">
                            <div className="setting-row">
                                <label>Start minimized to tray</label>
                                <input 
                                    type="checkbox" 
                                    checked={settings.startMinimized}
                                    onChange={(e) => {
                                        const newSettings = { ...settings, startMinimized: e.target.checked };
                                        setSettings(newSettings);
                                        ipcRenderer.send('update-settings', newSettings);
                                    }}
                                />
                            </div>
                            <div className="setting-row">
                                <label>Start with Windows</label>
                                <input 
                                    type="checkbox" 
                                    checked={settings.startWithWindows}
                                    onChange={(e) => {
                                        const newSettings = { ...settings, startWithWindows: e.target.checked };
                                        setSettings(newSettings);
                                        ipcRenderer.send('update-settings', newSettings);
                                    }}
                                />
                            </div>
                            <div className="setting-row">
                                <label>Global hotkey</label>
                                <span className="hotkey-display">{settings.globalHotkey}</span>
                            </div>
                            <div className="setting-divider"></div>
                            <div className="setting-row">
                                <label>Export mappings</label>
                                <button className="setting-btn" onClick={exportMappings}>Export</button>
                            </div>
                            <div className="setting-row">
                                <label>Import mappings</label>
                                <button className="setting-btn" onClick={importMappings}>Import</button>
                            </div>
                            <div className="setting-divider"></div>
                            <div className="setting-row">
                                <label>Controller type</label>
                                <button className="setting-btn" onClick={toggleControllerType}>
                                    {controllerType === 'xbox' ? 'Xbox' : 'PlayStation'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Profiles Panel */}
            {showProfiles && (
                <div className="presets-overlay" onClick={() => setShowProfiles(false)}>
                    <div className="presets-panel" onClick={e => e.stopPropagation()}>
                        <div className="presets-header">
                            <span>Profiles</span>
                            <button className="close-btn" onClick={() => setShowProfiles(false)}>×</button>
                        </div>
                        <div className="presets-list">
                            <button 
                                className="save-profile-btn"
                                onClick={() => {
                                    const name = prompt('Enter profile name:');
                                    if (name) saveProfile(name);
                                }}
                            >
                                + Save Current as Profile
                            </button>
                            {profiles.length === 0 ? (
                                <div className="empty-profiles">No saved profiles yet</div>
                            ) : (
                                profiles.map(profile => (
                                    <div key={profile.id} className="preset-card profile-card">
                                        <div className="profile-info" onClick={() => loadProfile(profile)}>
                                            <div className="preset-name">{profile.name}</div>
                                            <div className="preset-desc">
                                                {Object.values(profile.mappings).filter(v => v && v !== 'none').length} mappings
                                            </div>
                                        </div>
                                        <button 
                                            className="delete-profile-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (confirm(`Delete "${profile.name}"?`)) deleteProfile(profile.id);
                                            }}
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
            
            {/* Onboarding Modal */}
            {showOnboarding && (
                <div className="presets-overlay onboarding-overlay">
                    <div className="onboarding-panel">
                        <div className="onboarding-content">
                            <h2>LRemote</h2>
                            <p className="onboarding-subtitle">Controller mapping for Lightroom</p>
                            <div className="onboarding-tips">
                                <span>Connect controller</span>
                                <span>→</span>
                                <span>Press buttons</span>
                                <span>→</span>
                                <span>Assign actions</span>
                            </div>
                        </div>
                        <button className="onboarding-btn" onClick={completeOnboarding}>
                            Continue
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
