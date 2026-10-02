export const physicsDomains = [
  {
    id: 'mechanics',
    title: 'Classical Mechanics & Energy',
    short: 'Mechanics',
    color: '#91f2c3',
    foundation: 'Model motion with Newton’s laws, then track how work moves energy between kinetic and potential stores. Choose a system and reference level before applying conservation.',
    concepts: [
      { topic: 'Motion & force', formula: '\\(\\sum F = ma\\), \\(p=mv\\), \\(J=\\Delta p=F\\Delta t\\), \\(a_c=v^2/r=\\omega^2r\\)', intuition: 'A nonzero net force changes momentum, not motion by itself. In circular motion, the inward acceleration continually turns velocity; a force acting longer produces a larger impulse.', assumptions: 'The impulse shortcut FΔt assumes constant force; otherwise integrate force over time. Centripetal acceleration changes direction, and momentum conservation applies to an isolated system.' },
      { topic: 'Work & kinetic energy', formula: '\\(W=\\int \\mathbf F\\cdot d\\mathbf r\\), \\(K=\\tfrac12mv^2\\), \\(W_{net}=\\Delta K\\)', intuition: 'A force transfers energy only through its component along the displacement. Net work changes an object’s kinetic energy, while perpendicular forces can turn velocity without changing speed.', assumptions: 'W = Fd cos θ assumes constant force and a fixed direction angle. Kinetic energy is frame-dependent; use the same inertial frame throughout.' },
      { topic: 'Gravitation & potential', formula: '\\(F_g=GMm/r^2\\), \\(U_g=mgh\\) near Earth; \\(U(r)=-GMm/r\\) universally', intuition: 'Lifting mass against gravity stores energy that can later become motion. Far from Earth, gravitational attraction weakens with distance and the zero of potential is conventionally set at infinity.', assumptions: 'mgh assumes nearly constant g and height changes small compared with Earth’s radius. Universal gravitation uses center-to-center separation and point/spherically symmetric masses.' },
      { topic: 'Power & energy balance', formula: '\\(P=dW/dt=\\mathbf F\\cdot\\mathbf v\\); \\(K_i+U_i+W_{nc}=K_f+U_f\\)', intuition: 'Power measures how quickly energy is transferred, not how much energy is present. Conservative forces exchange kinetic and potential energy; friction and other nonconservative work move energy across the chosen system boundary.', assumptions: 'P = Fv is the instantaneous dot product; P = Fv requires force parallel to velocity. Mechanical energy alone is not conserved when friction or external work is present.' },
    ],
    animation: [
      { visual: 'A cart glides along a track; a force arrow grows and the velocity arrow responds.', formula: '\\(\\sum F=ma\\), \\(v(t)=v_0+at\\)', interpolation: 't: 0→2 s; x(t): x₀+v₀t+½at²; arrow length follows |v(t)|.', text: 'A net force changes the cart’s velocity; the arrow shows direction as well as speed.' },
      { visual: 'The cart climbs a ramp; kinetic and gravitational-energy bars exchange height.', formula: '\\(K=\\tfrac12mv^2,\\quad U_g=mgh\\)', interpolation: 'h rises 0→5 m; in the frictionless case K falls by exactly mgΔh.', text: 'The cart trades motion energy for gravitational potential energy as it climbs.' },
      { visual: 'A friction patch appears; a thermal bar grows while mechanical-energy bars shrink.', formula: '\\(K_i+U_i+W_{nc}=K_f+U_f\\)', interpolation: 'friction work ramps from 0 to −|W_f|; thermal energy increases by |W_f| for the combined system.', text: 'Mechanical energy is not destroyed: friction transfers it into internal energy.' },
    ],
    fallback: { summary: 'Forces change motion; work transfers energy. Keep track of the system and include every energy store.', analogy: 'Picture energy as coins moving between pockets: motion, height, and warmth. A push hands coins to the motion pocket; lifting moves them to height; rubbing moves them to warmth.' },
    problems: [
      { type: 'Standard application', question: 'A 2.0 kg book is lifted 5.0 m at constant speed. Find its increase in gravitational potential energy (g = 9.81 m s⁻²).', solution: 'ΔU = mgΔh = (2.0)(9.81)(5.0) = 98.1 J. Constant speed means ΔK = 0; the lifter supplies 98.1 J of work (ignoring losses).' },
      { type: 'Multi-step: mechanics → heating', question: 'A 1200 kg car starts from rest, accelerates at 2.0 m s⁻² for 30 m, then all its kinetic energy is dissipated into 8.0 kg of brake material (c = 450 J kg⁻¹ K⁻¹). Find speed and brake temperature rise.', solution: 'v² = v₀² + 2as = 120 m² s⁻², so v = 10.95 m s⁻¹. K = ½mv² = 72,000 J; set Q = mcΔT, giving ΔT = 72,000/(8.0×450) = 20.0 K. Assumes all kinetic energy heats that brake mass.' },
    ],
    quiz: [
      { q: 'A box moves at constant speed along a horizontal floor. Must the net force be zero?', a: 'Yes, in an inertial frame: constant velocity means zero acceleration and hence zero net force. Individual forces can still be nonzero and balance.' },
      { q: 'Can a centripetal force change an object’s kinetic energy in uniform circular motion?', a: 'No. It is perpendicular to the instantaneous velocity, so its power F·v is zero; it changes direction, not speed.' },
      { q: 'A stone is lifted higher, then released. Does mgh depend on the chosen zero height?', a: 'The numerical potential energy does, but a measurable change ΔU = mgΔh does not. Only differences affect the motion.' },
    ],
    uniforms: { uSpeed: 0.8, uScale: 0.65, uWave: 0.5 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  float path=0.12+0.18*sin(uv.x*2.0+1.0);
  float track=1.0-smoothstep(0.006,0.012,abs(uv.y+0.24));
  float cart=1.0-smoothstep(0.025,0.04,length(uv-vec2(0.45*sin(t*0.55),path)));
  float energy=step(uv.y,-0.02)*step(-0.62,uv.x)*step(uv.x,-0.58+uScale*1.5);
  vec3 col=vec3(0.025,0.04,0.055)+track*vec3(0.2,0.45,0.42);
  col+=cart*vec3(0.55,1.0,0.72)+energy*vec3(0.9,0.65,0.22);
  col+=0.025*sin(uv.x*16.0*uWave+t);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
  {
    id: 'rotation',
    title: 'Rotational Dynamics & Aerodynamics',
    short: 'Rotation & aero',
    color: '#71d5ff',
    foundation: 'Rotation is the angular counterpart of translation: torque changes angular momentum, while aerodynamic pressure differences generate lift and drag. Energy and power scale strongly with angular or flow speed.',
    concepts: [
      { topic: 'Torque & angular motion', formula: '\\(\\boldsymbol\\tau=\\mathbf r\\times\\mathbf F\\), \\(\\tau=rF\\sin\\theta=I\\alpha\\), \\(a_c=v^2/r=\\omega^2r\\)', intuition: 'A force produces rotation according to its perpendicular lever arm. Torque changes angular speed more when rotational inertia is small, while centripetal acceleration points inward.', assumptions: 'τ = Iα is simplest for a rigid body about a fixed principal axis with constant I. Centripetal acceleration is required for curved motion even when speed is constant.' },
      { topic: 'Rotational energy & motor speed', formula: '\\(K_{rot}=\\tfrac12I\\omega^2\\), \\(\\omega=2\\pi N/60\\)', intuition: 'Every part of a rotating body carries kinetic energy, weighted by its distance from the axis through I. Converting revolutions per minute to radians per second makes rotational equations dimensionally consistent.', assumptions: 'The rpm conversion uses N in revolutions per minute. I depends on the rotation axis and mass distribution, not just total mass.' },
      { topic: 'Lift & Bernoulli', formula: '\\(L=\\tfrac12\\rho v^2SC_L\\); \\(p+\\tfrac12\\rho v^2+\\rho gh=\\text{constant}\\)', intuition: 'A wing redirects airflow and establishes a pressure distribution; its integrated pressure force is lift. In steady ideal flow, faster regions have lower static pressure when elevation is unchanged.', assumptions: 'Bernoulli applies along a streamline for steady, incompressible, inviscid flow with no pump/turbine work. The lift formula is a model with coefficient CL determined by geometry and flow regime.' },
      { topic: 'Wind-turbine power', formula: '\\(P_e=\\tfrac12\\rho A C_p v^3\\eta_g\\eta_b\\), \\(A=\\pi R^2\\)', intuition: 'Wind carries kinetic energy flux proportional to air density, swept area, and the cube of wind speed. The power coefficient and component efficiencies reduce ideal wind power to useful electrical output.', assumptions: 'Cp cannot exceed the Betz limit 16/27 for an ideal actuator disk. Real turbines also have cut-in/rated/cut-out speeds; do not extrapolate the cubic law indefinitely.' },
    ],
    animation: [
      { visual: 'A lever rotates around a pivot; force arrow angle and perpendicular arm are highlighted.', formula: '\\(\\tau=rF\\sin\\theta\\)', interpolation: 'θ: 0→90°; displayed torque rises from zero to rF.', text: 'Only the component of force perpendicular to the lever turns it.' },
      { visual: 'An airfoil sits in streamlines; faster top flow is paired with a lower-pressure color field.', formula: '\\(p+\\tfrac12\\rho v^2=\\text{constant}\\)', interpolation: 'v_top/v_free: 1→1.25; pressure tint follows Δp≈½ρ(v_free²−v_top²).', text: 'At equal height in ideal flow, a faster streamline corresponds to lower static pressure.' },
      { visual: 'A turbine rotor spins; wind arrows and an electrical-power meter respond to speed.', formula: '\\(P_e=\\tfrac12\\rho\\pi R^2C_pv^3\\eta\\)', interpolation: 'wind speed: 6→12 m s⁻¹; power scales with v³, while blade radius sets swept area.', text: 'Doubling wind speed gives eight times the ideal captured power, before rated-power limits.' },
    ],
    fallback: { summary: 'Torque is the turning effect of force. Wind power depends especially strongly on speed because it scales as v³.', analogy: 'A door is easiest to swing when you push far from its hinge and sideways, not toward the hinge. A turbine is like a larger net in a faster river: it intercepts more moving air and that air carries much more energy.' },
    problems: [
      { type: 'Standard application', question: 'A 0.40 m wrench is pulled with 50 N at 30° to the wrench. Find the torque magnitude.', solution: 'τ = rF sinθ = (0.40)(50)sin30° = 10 N m. The maximum for these r and F would be 20 N m at 90°.' },
      { type: 'Multi-step: wind → rotation → circuit', question: 'A turbine has R = 20 m, ρ = 1.2 kg m⁻³, Cp = 0.40, wind speed 10 m s⁻¹, and combined efficiencies 0.90. At 15 rpm, it supplies a 480 V resistive load. Find electrical power, generator torque, load current, and equivalent resistance.', solution: 'A = πR² = 1256.6 m². Pₑ = ½ρACp v³η = 2.71×10⁵ W. ω = 2π(15)/60 = 1.571 rad s⁻¹, so τ = P/ω = 1.73×10⁵ N m. The load current is I=P/V=565 A and R=V²/P=0.848 Ω, assuming rated steady operation and ideal voltage conversion.' },
    ],
    quiz: [
      { q: 'If wind speed doubles while swept area and Cp stay fixed, what happens to ideal turbine power?', a: 'It increases by 2³ = 8, because wind kinetic-energy flux scales with v³. A real turbine may hit rated power instead.' },
      { q: 'A force points directly at a door hinge. Does it create torque about that hinge?', a: 'No: its line of action passes through the pivot, so the perpendicular lever arm and rF sinθ are zero.' },
      { q: 'Does Bernoulli mean faster air always has lower pressure in every situation?', a: 'No. The inverse relation follows along a streamline under Bernoulli assumptions, especially at equal height; pumps, viscous losses, unsteadiness, and elevation changes matter.' },
    ],
    uniforms: { uSpeed: 0.7, uScale: 0.7, uWave: 0.5 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  float r=length(uv);
  float angle=atan(uv.y,uv.x);
  float rotor=1.0-smoothstep(0.012,0.026,abs(sin(angle*3.0+t)*r-0.28*uScale));
  float flow=0.5+0.5*sin(uv.x*19.0*uWave-t+uv.y*4.0);
  float wing=1.0-smoothstep(0.015,0.045,abs(uv.y-0.10*sin(uv.x*4.0)));
  vec3 col=vec3(0.025,0.045,0.07)+flow*vec3(0.06,0.22,0.3);
  col+=rotor*vec3(0.4,0.8,1.0)+wing*vec3(0.9,0.65,0.28);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
  {
    id: 'thermal',
    title: 'Thermal Physics & Heat Transfer',
    short: 'Thermal physics',
    color: '#ffb17b',
    foundation: 'Thermal models describe energy transfer by temperature difference, phase change, and radiation. Always distinguish energy (joules) from a transfer rate (watts), and state the material or surface assumptions.',
    concepts: [
      { topic: 'Heating & phase change', formula: '\\(Q=mc\\Delta T\\), \\(Q=mL\\)', intuition: 'Temperature change stores sensible energy in microscopic motion. During a phase change, energy changes molecular arrangement while temperature stays approximately constant at fixed pressure.', assumptions: 'Use the correct specific heat for the phase and temperature range. Latent heat applies during a phase transition; do not combine it with a temperature rise through the transition without separate steps.' },
      { topic: 'Conduction & transmittance', formula: '\\(\\dot Q=kA(T_h-T_c)/d\\); \\(U=k/d\\) for a single uniform layer', intuition: 'A temperature gradient drives conductive energy flow through matter. Thinner, more conductive layers transfer heat faster, while series layers add thermal resistance.', assumptions: 'The rate law assumes steady one-dimensional conduction, constant k, uniform area, and negligible contact resistance. U = k/d is only a single-layer value; composites use reciprocal summed resistances.' },
      { topic: 'Thermal radiation', formula: '\\(P_{net}=\\epsilon\\sigma A(T_s^4-T_{sur}^4)\\)', intuition: 'All matter emits electromagnetic radiation, and emission rises rapidly with absolute temperature. Net radiative transfer is emission minus absorbed surroundings, so the environment matters.', assumptions: 'Temperatures must be in kelvin; ε is emissivity and surfaces may need view factors. P = σAT⁴ is ideal blackbody emission to cold surroundings, not generally net power.' },
      { topic: 'Insulation & energy rates', formula: '\\(E=Pt\\); \\(R_{th}=d/(kA)\\), \\(\\dot Q=\\Delta T/R_{th}\\)', intuition: 'Power integrated over time gives transferred energy. Thermal resistance packages geometry and material properties into a convenient series-network model.', assumptions: 'Keep watts and seconds consistent to obtain joules. U-value has units W m⁻² K⁻¹; it is not generally k/d unless area is factored separately.' },
    ],
    animation: [
      { visual: 'A hot slab and cool slab appear; heat-flow arrows cross a material layer.', formula: '\\(\\dot Q=kA\\Delta T/d\\)', interpolation: 'ΔT: 0→40 K; arrow density is proportional to kAΔT/d.', text: 'A larger temperature difference drives a greater conductive heat-transfer rate.' },
      { visual: 'A temperature-profile line becomes steeper as slab thickness changes.', formula: '\\(q_x=-k\\,dT/dx\\)', interpolation: 'x spans 0→d; T interpolates from T_hot to T_cold; flux points down-gradient.', text: 'Heat flows from hot to cold; the minus sign records that direction.' },
      { visual: 'A glowing surface radiates toward a cooler enclosure; emission colors intensify.', formula: '\\(P_{net}=\\epsilon\\sigma A(T_s^4-T_{sur}^4)\\)', interpolation: 'T_s: 300→700 K; emitted power follows the fourth power in kelvin.', text: 'Radiative power responds dramatically to absolute temperature, not Celsius temperature.' },
    ],
    fallback: { summary: 'Heat flows down a temperature difference. The rate depends on the path and material; phase changes can absorb energy without raising temperature.', analogy: 'Imagine temperature as water level and heat as water flow. A steep level difference and a wide open channel move more water; a thick, insulating wall narrows the channel.' },
    problems: [
      { type: 'Standard application', question: 'A wall has k = 0.80 W m⁻¹ K⁻¹, area 2.0 m², thickness 0.10 m, and a 20 K temperature difference. Find its steady conductive rate.', solution: 'Q̇ = kAΔT/d = (0.80)(2.0)(20)/(0.10) = 320 W. The single-layer transmittance is U = k/d = 8.0 W m⁻² K⁻¹.' },
      { type: 'Multi-step: circuit → heating → temperature', question: 'A 24 V resistive heater of 1.8 Ω operates for 10 min and transfers 80% of its energy to 0.50 kg of water. Find electrical power and the water temperature rise (c = 4180 J kg⁻¹ K⁻¹).', solution: 'P = V²/R = 24²/1.8 = 320 W. Useful heat is Q = 0.80Pt = 0.80(320)(600) = 153,600 J. Thus ΔT = Q/(mc) = 153,600/(0.50×4180) = 73.5 K, neglecting phase change and vessel heating.' },
    ],
    quiz: [
      { q: 'A black surface warms from 300 K to 600 K. How does its ideal emitted power per area change?', a: 'It rises by 2⁴ = 16, since blackbody emission is σT⁴. Net transfer still depends on surroundings.' },
      { q: 'During melting at fixed pressure, does supplied latent heat necessarily raise temperature?', a: 'No. It changes phase and internal structure while temperature is approximately constant until melting is complete.' },
      { q: 'Two equal-thickness wall layers are placed in series. Is the total U-value the sum of their individual U-values?', a: 'No. Thermal resistances add in series: R_total = Σ dᵢ/(kᵢA), and U = 1/(R_total A) for the area-normalized form.' },
    ],
    uniforms: { uSpeed: 0.35, uScale: 0.7, uWave: 0.65 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  float center=0.28*sin(t)+0.10*sin(uv.x*5.0*uWave);
  float spread=0.08+0.035*mod(t,2.0);
  float heat=exp(-pow((uv.x-center)/spread,2.0))*uScale;
  float boundary=1.0-smoothstep(0.006,0.015,abs(uv.y+0.15));
  vec3 col=vec3(0.025,0.04,0.06)+heat*vec3(1.0,0.28,0.08);
  col+=boundary*vec3(0.14,0.58,0.72);
  col+=0.025*sin(uv.x*28.0*uWave+t);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
  {
    id: 'gases',
    title: 'Ideal Gases & Kinetic Theory',
    short: 'Gases',
    color: '#d7f171',
    foundation: 'Macroscopic pressure and temperature emerge from molecular motion and collisions. The ideal-gas model is powerful when particles are dilute and interactions and molecular volume are negligible.',
    concepts: [
      { topic: 'Equation of state', formula: '\\(pV=nRT=Nk_BT\\)', intuition: 'Pressure rises when particles hit the container walls more often or transfer more momentum per collision. At fixed amount and volume, higher absolute temperature means greater average molecular kinetic energy and pressure.', assumptions: 'Use kelvin and absolute pressure. Ideal behavior is most accurate at low density and high temperature, away from condensation and strong intermolecular forces.' },
      { topic: 'Microscopic pressure', formula: '\\(pV=\\tfrac13Nm\\langle c^2\\rangle=\\tfrac23N\\langle K\\rangle\\)', intuition: 'Gas pressure is the cumulative momentum delivered to container walls by molecular impacts. Faster random motion increases both momentum transfer and the pressure.', assumptions: 'The relation assumes an isotropic distribution of noninteracting particles in equilibrium. Distinguish mean-square speed ⟨c²⟩ from the square of mean speed.' },
      { topic: 'Mean kinetic energy & speed', formula: '\\(\\langle K\\rangle=\\tfrac32k_BT=\\tfrac{3RT}{2N_A}\\); \\(c_{rms}=\\sqrt{3RT/M}\\)', intuition: 'Temperature measures average translational kinetic energy per molecule for a classical ideal gas. At equal temperature, heavier molecules move more slowly on average.', assumptions: 'The 3/2 factor is for three translational degrees of freedom in a classical monatomic ideal gas. Molecular mass M is in kg mol⁻¹ for the rms-speed formula.' },
      { topic: 'First law & heat capacity', formula: '\\(\\Delta U=Q-W\\) (work by gas); \\(\\Delta U=nC_V\\Delta T\\)', intuition: 'Heat and work are energy-transfer routes; internal energy changes by their signed net. For an ideal gas, internal energy depends only on temperature.', assumptions: 'State the sign convention: here W is work done by the gas. Cᵥ depends on available degrees of freedom and temperature; monatomic ideal gas has Cᵥ = 3R/2.' },
    ],
    animation: [
      { visual: 'Molecules move randomly inside a box and collide elastically with its walls.', formula: '\\(pV=\\tfrac13Nm\\langle c^2\\rangle\\)', interpolation: 'molecular speed scale c_rms rises 0.7→1.3; collision trails and wall impacts intensify.', text: 'Pressure comes from many microscopic momentum transfers at the walls.' },
      { visual: 'A piston compresses the box; volume falls and pressure gauge rises.', formula: '\\(pV=nRT\\)', interpolation: 'V: 1.0→0.65 at fixed T,n; p changes inversely with V.', text: 'For a fixed amount of ideal gas at fixed temperature, compression raises pressure.' },
      { visual: 'A temperature gauge warms; molecule paths lengthen and the speed distribution broadens.', formula: '\\(\\langle K\\rangle=\\tfrac32k_BT\\)', interpolation: 'T: 200→500 K; characteristic molecular speed scales as √T.', text: 'Heating raises average molecular kinetic energy linearly; typical speed grows as the square root.' },
    ],
    fallback: { summary: 'Temperature tracks average molecular motion; pressure is the repeated impact of molecules on walls. Volume, temperature, and particle count together set ideal-gas pressure.', analogy: 'Think of a room full of bouncing ping-pong balls. More balls, a smaller room, or faster balls means more frequent and harder wall impacts.' },
    problems: [
      { type: 'Standard application', question: 'Find the pressure of 2.00 mol of ideal gas at 300 K in 0.0100 m³. Use R = 8.314 J mol⁻¹ K⁻¹.', solution: 'p = nRT/V = (2.00)(8.314)(300)/(0.0100) = 4.99×10⁵ Pa.' },
      { type: 'Multi-step: piston → gas energy', question: 'A 0.50 mol monatomic ideal gas at 300 K and 0.0100 m³ receives 500 J of heat at constant pressure. Find final temperature and volume.', solution: 'At constant pressure, Q = nCₚΔT and Cₚ = 5R/2, so ΔT = 500/[0.50(5R/2)] = 48.1 K; T₂ = 348.1 K. Since V/T is constant at fixed p,n, V₂ = 0.0100(348.1/300) = 0.0116 m³. The gas does expansion work; using ΔU = Q would be incorrect here.' },
    ],
    quiz: [
      { q: 'At the same temperature, do heavier and lighter ideal-gas molecules have the same mean translational kinetic energy?', a: 'Yes: each has mean kinetic energy 3kBT/2. Heavier molecules have lower rms speed because energy is shared with greater mass.' },
      { q: 'If an ideal gas is compressed isothermally to half its volume, what happens to pressure?', a: 'It doubles by pV = constant at fixed n and T. The gas must exchange heat during the process to keep temperature fixed.' },
      { q: 'Does pV = nRT predict a real gas accurately at arbitrarily high pressure?', a: 'No. Molecular volume and intermolecular forces become important at high density; the ideal-gas assumptions fail.' },
    ],
    uniforms: { uSpeed: 0.9, uScale: 0.65, uWave: 0.5 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  vec2 p=uv*vec2(1.5,2.0);
  float dots=0.0;
  for(int i=0;i<12;i++){
    float fi=float(i);
    vec2 c=vec2(sin(t*(0.5+fi*0.031)+fi*12.3),cos(t*(0.7+fi*0.023)+fi*8.1))*0.32*uScale;
    dots+=1.0-smoothstep(0.018,0.032,length(p-c));
  }
  float wall=max(step(0.57,abs(uv.x)),step(0.38,abs(uv.y)));
  vec3 col=vec3(0.025,0.045,0.055)+dots*vec3(0.62,0.83,0.34);
  col=mix(col,vec3(0.4,0.62,0.32),wall*0.25);
  col+=0.02*sin(uv.x*18.0*uWave+t);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
  {
    id: 'waves',
    title: 'Waves, Optics & Acoustics',
    short: 'Waves & optics',
    color: '#c2a2ff',
    foundation: 'Wave behavior follows from phase, wavelength, frequency, and boundary conditions. Interference, diffraction, refraction, and acoustic transmission are different outcomes of superposition and impedance matching.',
    concepts: [
      { topic: 'Wave speed & Doppler', formula: '\\(v=f\\lambda\\); \\(f_{obs}=f_s\\,v/(v-v_s)\\) for approaching source', intuition: 'A wave transports phase at speed v, so each oscillation per second occupies one wavelength along the path. Relative source-observer motion changes the spacing of arriving wavefronts and therefore observed frequency.', assumptions: 'The displayed Doppler form assumes a stationary observer and source approaching through a stationary medium; use signed velocities and the full formula otherwise. Sound requires a medium; light Doppler shift uses relativity at high speed.' },
      { topic: 'Double-slit interference', formula: '\\(\\Delta y=\\lambda D/a\\)', intuition: 'Nearby slits send waves whose phase difference varies across the screen. Bright fringes occur when path difference is an integer wavelength, giving nearly uniform spacing for small angles.', assumptions: 'Assumes coherent monochromatic light, slit spacing a, screen distance D ≫ a, and paraxial angles. Δy is fringe spacing, not the total pattern width.' },
      { topic: 'Diffraction & resolution', formula: '\\(d\\sin\\theta=n\\lambda\\); \\(\\theta_{min}\\approx1.22\\lambda/D_{aperture}\\)', intuition: 'A periodic grating adds many slit contributions, producing sharp principal maxima at constructive-interference angles. A circular aperture spreads a point image into an Airy pattern and limits angular resolution.', assumptions: 'Grating order n is integer and only propagating orders with |sinθ|≤1 exist. Rayleigh’s 1.22λ/D applies to a circular aperture under the stated resolution criterion, not a slit.' },
      { topic: 'Lenses, illuminance & sound level', formula: '\\(1/f=1/u+1/v\\); \\(P_{lens}=1/f\\); \\(E_v=\\Phi_v/A\\); \\(L_I=10\\log_{10}(I/I_0)\\)', intuition: 'A thin lens bends paraxial rays so object and image distances satisfy a geometric relation; lens power expresses its focusing strength in inverse metres. Illuminance is luminous flux spread over area, while decibels express acoustic intensity ratios logarithmically.', assumptions: 'Lens equation uses the real-is-positive convention shown; power in dioptres requires f in metres. Illuminance Eᵥ is not electric field E; sound reference I₀ is conventionally 10⁻¹² W m⁻² in air.' },
      { topic: 'Acoustic impedance & absorption', formula: '\\(Z=\\rho c\\); \\(R_I=((Z_2-Z_1)/(Z_2+Z_1))^2\\); \\(I=I_0e^{-\\mu x}\\)', intuition: 'An impedance mismatch reflects part of an incident acoustic intensity at a boundary. Absorption through a uniform medium reduces intensity exponentially with path length.', assumptions: 'Reflection formula assumes normal incidence and lossless media; oblique incidence needs angle-dependent impedance. μ is an intensity attenuation coefficient (m⁻¹), not an amplitude coefficient.' },
    ],
    animation: [
      { visual: 'Two coherent point sources emit expanding rings that combine into bright and dark bands.', formula: '\\(\\Delta r=m\\lambda\\) constructive; \\(\\Delta y=\\lambda D/a\\)', interpolation: 'phase difference cycles with position; source spacing a and wavelength λ set fringe separation.', text: 'Bright fringes form where the two waves arrive in phase.' },
      { visual: 'A moving source emits wavefronts; rings bunch ahead and spread behind.', formula: '\\(f_{obs}=f_s\\,v/(v-v_s)\\)', interpolation: 'source velocity v_s: 0→0.4v toward observer; front wavelength contracts.', text: 'A source moving toward you emits successive crests from progressively closer positions.' },
      { visual: 'A circular aperture narrows and the central diffraction spot broadens as wavelength increases.', formula: '\\(\\theta_{min}\\approx1.22\\lambda/D\\)', interpolation: 'λ: 450→700 nm; angular spot width scales directly with λ and inversely with aperture D.', text: 'Longer wavelengths or smaller apertures make fine angular details harder to resolve.' },
    ],
    fallback: { summary: 'Waves add by phase. Their wavelength compared with gaps, boundaries, and apertures determines the interference or diffraction pattern.', analogy: 'Drop two pebbles into a pond: where crests meet, the water rises; where a crest meets a trough, they cancel. A narrow doorway spreads waves because the opening is comparable to their wavelength.' },
    problems: [
      { type: 'Standard application', question: 'Light of wavelength 600 nm passes through slits 0.30 mm apart onto a screen 2.0 m away. Find the fringe spacing.', solution: 'Δy = λD/a = (600×10⁻⁹)(2.0)/(0.30×10⁻³) = 4.0×10⁻³ m = 4.0 mm.' },
      { type: 'Multi-step: impedance → attenuation → dB', question: 'An 80 dB sound in air (Z₁ = 412 kg m⁻² s⁻¹) enters water (Z₂ = 1.48×10⁶ kg m⁻² s⁻¹) at normal incidence, then travels 3.0 m with μ = 0.20 m⁻¹. Estimate the transmitted intensity and level. Take I₀ = 10⁻¹² W m⁻².', solution: 'Incident intensity is 10⁻⁴ W m⁻². R_I = [(Z₂−Z₁)/(Z₂+Z₁)]² ≈ 0.9989, so the transmitted fraction is 1−R_I ≈ 0.00111. After attenuation, I = 10⁻⁴(0.00111)e^(−0.60) ≈ 6.1×10⁻⁸ W m⁻². The level is 10log₁₀(I/I₀) ≈ 47.9 dB. This ideal normal-incidence model ignores mode conversion and real interface losses.' },
    ],
    quiz: [
      { q: 'A moving siren approaches you, then passes. What happens to the observed pitch?', a: 'It is higher while approaching and drops when receding, because wavefronts are compressed ahead and spread behind. The source frequency itself need not change.' },
      { q: 'If double-slit wavelength doubles while geometry is fixed, what happens to fringe spacing?', a: 'It doubles: Δy = λD/a. The small-angle geometry is assumed unchanged.' },
      { q: 'Does a lens with a larger aperture improve angular resolution at fixed wavelength?', a: 'Yes. The Rayleigh angle is about 1.22λ/D, so a larger aperture gives a smaller diffraction-limited angle.' },
    ],
    uniforms: { uSpeed: 0.5, uScale: 0.7, uWave: 0.8 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  vec2 a=uv-vec2(-0.22,0.0), b=uv-vec2(0.22,0.0);
  float phaseA=length(a)*22.0*uWave-t;
  float phaseB=length(b)*22.0*uWave-t;
  float wave=sin(phaseA)+sin(phaseB);
  float bands=0.5+0.5*cos(phaseA-phaseB);
  float field=0.5+0.5*cos(wave*1.4);
  vec3 col=vec3(0.04,0.025,0.08)+field*vec3(0.28,0.18,0.65);
  col+=bands*uScale*vec3(0.34,0.48,0.8);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
  {
    id: 'electromagnetism',
    title: 'Electromagnetism & Circuits',
    short: 'Electromagnetism',
    color: '#ff806d',
    foundation: 'Electric charges create fields and potentials; moving charge constitutes current. Circuit rules express charge conservation at junctions and energy conservation around closed loops.',
    concepts: [
      { topic: 'Coulomb force & electric field', formula: '\\(F=k_e q_1q_2/r^2\\); \\(E=k_e|Q|/r^2\\)', intuition: 'A charge creates an electric field that exerts force on other charges. Field strength falls as inverse-square distance because the influence spreads over spherical area.', assumptions: 'Point-charge expressions assume vacuum or a homogeneous dielectric represented by ε. Include vector direction and the sign of charges; E is force per positive test charge.' },
      { topic: 'Electric potential & uniform fields', formula: '\\(V=k_eQ/r\\); \\(|E|=|\\Delta V|/d\\) for a uniform parallel-plate field', intuition: 'Potential is energy per unit charge and adds as a scalar, making it useful for networks of sources. Between ideal parallel plates, a uniform potential drop creates a nearly uniform field directed from higher to lower potential.', assumptions: 'Point-charge potential uses zero at infinity and is signed with Q. E = |ΔV|/d is a magnitude for a uniform field away from fringing edges.' },
      { topic: 'Current & material resistance', formula: '\\(I=nqAv_d\\); \\(R=\\rho L/A\\)', intuition: 'Current counts how much charge crosses a section each second; drift speed is small even when an electrical signal propagates quickly. A longer or narrower uniform conductor impedes current more.', assumptions: 'n is carrier number density, q charge magnitude, and vd drift-speed magnitude. Resistivity ρ can vary with temperature; do not confuse it with mass density.' },
      { topic: 'Circuits & power', formula: '\\(R_s=\\sum R_i\\); \\(1/R_p=\\sum1/R_i\\); \\(P=IV=I^2R=V^2/R\\)', intuition: 'Series elements share one current and their voltage drops add; parallel branches share voltage and their currents add. Electrical power is the rate at which electrical energy becomes heat, light, or mechanical work.', assumptions: 'Ohm’s law and equivalent resistance assume linear ohmic components at the stated operating condition. Use consistent circuit sign conventions and distinguish emf from terminal voltage under load.' },
    ],
    animation: [
      { visual: 'Field lines radiate from a positive point charge; arrow density fades with radius.', formula: '\\(E=k_eQ/r^2\\)', interpolation: 'r: 0.12→0.55 m; field magnitude falls as 1/r².', text: 'The field spreads over larger spherical shells as distance increases.' },
      { visual: 'Charges drift through a wire; a circuit loop highlights current and resistor voltage drop.', formula: '\\(I=nqAv_d\\), \\(V=IR\\)', interpolation: 'drift velocity and current arrows scale together; resistor heat glow follows I²R.', text: 'Current is charge flow per time; resistance converts electrical energy into thermal energy.' },
      { visual: 'Series and parallel branches illuminate; node charge flow balances.', formula: '\\(\\sum I_{in}=\\sum I_{out}\\), \\(\\sum\\Delta V=0\\)', interpolation: 'branch resistance changes continuously; current redistributes while the node rule remains balanced.', text: 'Charge does not pile up at an ideal junction, and energy balances around a loop.' },
    ],
    fallback: { summary: 'Charges create electric pushes and energy-per-charge differences. Circuits guide charge flow; resistance determines how voltage and current relate.', analogy: 'Think of voltage as a height difference in a water loop and current as flow rate. A narrow pipe resists flow, and branching pipes divide the flow while the total is conserved.' },
    problems: [
      { type: 'Standard application', question: 'A 12 V battery drives a 4 Ω and 8 Ω resistor in parallel. Find the equivalent resistance and total current.', solution: '1/R = 1/4 + 1/8 = 3/8 Ω⁻¹, so R = 8/3 = 2.67 Ω. I = V/R = 12/(8/3) = 4.50 A.' },
      { type: 'Multi-step: network → heating', question: 'A 12 V ideal source drives a 4 Ω resistor in series with a parallel pair of 6 Ω and 3 Ω resistors. Find source current and energy dissipated in the 4 Ω resistor in 5.0 min.', solution: 'Parallel equivalent is 1/(1/6+1/3) = 2 Ω; total R = 6 Ω, so I = 12/6 = 2.0 A. Series-resistor power is I²R = 16 W. Over 300 s, E = Pt = 4800 J.' },
    ],
    quiz: [
      { q: 'A positive test charge is released near a positive point charge. Which way does it initially accelerate?', a: 'Away from the source charge, along the electric field direction. Like charges repel.' },
      { q: 'Adding a resistor in parallel to an ideal voltage source makes total current what?', a: 'Larger, because an added parallel branch lowers equivalent resistance while source voltage stays fixed.' },
      { q: 'Can current be used up as it passes through a resistor?', a: 'No. In steady state the same charge per second enters and leaves a series element; electrical energy is transferred, not charge consumed.' },
    ],
    uniforms: { uSpeed: 0.55, uScale: 0.7, uWave: 0.5 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  vec2 p=uv-vec2(-0.2,0.0);
  float r=length(p)+0.001;
  float field=0.5+0.5*sin(atan(p.y,p.x)*12.0+log(r)*14.0*uWave-t);
  float charge=1.0-smoothstep(0.035,0.06,r);
  float wire=1.0-smoothstep(0.012,0.024,abs(uv.y+0.27));
  float pulse=pow(0.5+0.5*sin(uv.x*25.0-t*3.0),8.0);
  vec3 col=vec3(0.025,0.025,0.065)+field*uScale*vec3(0.25,0.35,0.85);
  col+=charge*vec3(1.0,0.38,0.25)+wire*(0.12+pulse)*vec3(0.25,0.95,0.7);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
  {
    id: 'quantum',
    title: 'Quantum & Atomic Physics',
    short: 'Quantum',
    color: '#f49bce',
    foundation: 'Quantum interactions exchange energy in discrete packets, and matter also has wave properties. The formulas below connect photon energy, electron kinetic energy, momentum, and spatial resolution.',
    concepts: [
      { topic: 'Photon energy & photoelectric effect', formula: '\\(E_\\gamma=hf=hc/\\lambda\\); \\(K_{max}=\\tfrac12m_ev_{max}^2=hf-\\phi=eV_s\\)', intuition: 'A photon delivers one quantum hf to an electron; energy above the material work function φ appears as electron kinetic energy. Increasing intensity raises the number of emitted electrons, while frequency sets their maximum energy.', assumptions: 'Emission requires hf ≥ φ; one-photon photoelectric emission is assumed. Distinguish stopping voltage Vs from electron energy in joules: Kmax = eVs.' },
      { topic: 'de Broglie matter waves', formula: '\\(\\lambda=h/p\\), and \\(p\\approx mv\\) nonrelativistically', intuition: 'Every particle with momentum has an associated wavelength, which becomes noticeable when its scale approaches apertures or atomic spacing. Increasing momentum shortens the wavelength.', assumptions: 'p = mv is nonrelativistic; for relativistic particles use p = γmv. For an electron accelerated through voltage V, λ = h/√(2me eV) only when eV ≪ mec².' },
      { topic: 'Atomic energy levels', formula: '\\(\\Delta E=hf=hc/\\lambda\\)', intuition: 'An atom absorbs or emits a photon when it moves between allowed energy states. The photon frequency records the energy gap, giving discrete spectral lines.', assumptions: 'The simple relation concerns energy conservation; actual line positions can shift with selection rules, external fields, fine structure, and broadening.' },
      { topic: 'Resolution & uncertainty scale', formula: '\\(\\theta_{min}\\approx1.22\\lambda/D\\); \\(\\Delta x\\Delta p\\ge\\hbar/2\\)', intuition: 'Wave diffraction limits how finely an optical instrument can separate angular details. Quantum uncertainty limits simultaneous spreads in conjugate observables; it is not merely measurement clumsiness.', assumptions: 'Rayleigh’s aperture formula is classical diffraction for a circular pupil. The uncertainty relation applies to standard deviations in a quantum state, not arbitrary instrument errors.' },
    ],
    animation: [
      { visual: 'Photons strike a metal; electrons emerge only when photon energy exceeds a threshold.', formula: '\\(K_{max}=hf-\\phi\\)', interpolation: 'frequency rises through f₀=φ/h; emitted-electron speed starts at zero above threshold.', text: 'Below threshold, increasing intensity alone cannot supply enough energy per photon.' },
      { visual: 'An electron wave crosses a slit; its wavelength controls the diffraction spread.', formula: '\\(\\lambda=h/p\\)', interpolation: 'momentum p rises; wavelength and diffraction width decrease inversely.', text: 'More momentum means a shorter de Broglie wavelength.' },
      { visual: 'A two-level atom absorbs or emits a photon; the spectrum shows one discrete line.', formula: '\\(E_2-E_1=hf=hc/\\lambda\\)', interpolation: 'energy gap ΔE selects photon frequency f=ΔE/h and wavelength λ=hc/ΔE.', text: 'The atom exchanges exactly the energy gap, so its spectrum is discrete.' },
    ],
    fallback: { summary: 'Light and matter exchange energy in packets, and particles behave like waves. Frequency sets photon energy; momentum sets matter wavelength.', analogy: 'Imagine a staircase rather than a ramp: an atom can move only between allowed steps. A photon must match the step height, while an electron wave spreads like ripples passing through a narrow opening.' },
    problems: [
      { type: 'Standard application', question: 'A 400 nm photon strikes a surface with work function φ = 2.00 eV. Find maximum electron kinetic energy and speed. Use hc = 1240 eV nm and me = 9.11×10⁻³¹ kg.', solution: 'Photon energy = 1240/400 = 3.10 eV, so Kmax = 3.10−2.00 = 1.10 eV = 1.762×10⁻¹⁹ J. v = √(2K/me) = 6.22×10⁵ m s⁻¹, safely nonrelativistic.' },
      { type: 'Multi-step: photoelectric effect → matter-wave diffraction', question: 'A 300 nm photon ejects an electron from a surface with φ = 2.30 eV. Find stopping voltage, maximum speed, de Broglie wavelength, and the Rayleigh angle for a circular aperture of diameter 10 nm.', solution: 'Eγ = 1240/300 = 4.13 eV; Kmax = 1.83 eV, so Vs = 1.83 V. Convert K = 2.93×10⁻¹⁹ J: v = √(2K/me) = 8.02×10⁵ m s⁻¹. λₑ = h/√(2meK) = 0.908 nm. Treating the electron wave with the circular-aperture criterion, θmin ≈ 1.22λₑ/D = 1.22(0.908)/10 = 0.111 rad ≈ 6.35°. This idealized diffraction estimate assumes a coherent electron beam and far-field resolution.' },
    ],
    quiz: [
      { q: 'Photoelectric light is below threshold frequency. Can arbitrarily high intensity eject electrons in the one-photon model?', a: 'No. Each photon still has energy hf below φ; intensity increases photon count, not energy per photon.' },
      { q: 'An electron’s momentum doubles. What happens to its de Broglie wavelength?', a: 'It halves, since λ = h/p.' },
      { q: 'An atom emits a photon when it drops to a lower energy level. How is photon wavelength related to the energy gap?', a: 'λ = hc/ΔE, so a larger energy gap produces a shorter wavelength and higher frequency.' },
    ],
    uniforms: { uSpeed: 0.45, uScale: 0.7, uWave: 0.75 },
    shader: `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
    uniform float uStage;
    void mainImage(out vec4 fragColor, in vec2 fragCoord) {
      vec2 uv=(fragCoord-0.5*iResolution.xy)/iResolution.y;
      float t=iTime*uSpeed+uStage*0.3;
  float psi=sin(uv.x*19.0*uWave+t)*exp(-uv.x*uv.x*5.0);
  float probability=psi*psi*uScale;
  float nodes=1.0-smoothstep(0.008,0.02,abs(uv.y+0.18+probability*0.35));
  float photon=1.0-smoothstep(0.012,0.026,length(uv-vec2(0.38*sin(t),0.15)));
  float levels=1.0-smoothstep(0.008,0.018,abs(uv.y-0.28));
  vec3 col=vec3(0.035,0.025,0.065)+probability*vec3(0.62,0.22,0.6);
  col+=nodes*vec3(0.95,0.55,0.82)+photon*vec3(0.65,0.86,1.0);
  col+=levels*vec3(0.32,0.25,0.5);
  col+=uStage*vec3(0.025,0.012,0.03);
  fragColor=vec4(col,1.0);
}`,
  },
];

export const shaderUniformSource = `uniform float uSpeed;
uniform float uScale;
uniform float uWave;
`;
