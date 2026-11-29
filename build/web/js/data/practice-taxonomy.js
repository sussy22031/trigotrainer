const taxonomyGroups = [
  { group: 'Hydrocarbons', subgroups: [
    { name: 'Acyclic · saturated', leaves: [
      ['alkane', 'Alkane'],
      ['parenthesizedSubstituents', 'Parenthesized branches (bis/tris)'],
    ] },
    { name: 'Acyclic · unsaturated', leaves: [['alkene', 'Alkene'], ['alkyne', 'Alkyne'], ['alkadiene', 'Alkadiene']] },
    { name: 'Cycloaliphatics', leaves: [['cycloalkane', 'Cycloalkane'], ['cycloalkene', 'Cycloalkene']] },
    { name: 'Arenes · monocyclic and polycyclic', leaves: [['monocyclicArene', 'Monocyclic arene'], ['polycyclicArene', 'Polycyclic arene']] },
  ] },
  { group: 'Heterocycles', subgroups: [
    { name: 'Alicyclic · saturated', leaves: [['oxirane', 'Oxirane'], ['tetrahydrofuran', 'Tetrahydrofuran (THF)'], ['piperidine', 'Piperidine']] },
    { name: 'Alicyclic · unsaturated', leaves: [['dihydropyran', 'Dihydropyran'], ['pyrroline', 'Pyrroline']] },
    { name: 'Heteroaromatics · monocyclic', leaves: [['pyridine', 'Pyridine'], ['pyrimidine', 'Pyrimidine / diazines'], ['furan', 'Furan'], ['pyrrole', 'Pyrrole'], ['thiophene', 'Thiophene']] },
    { name: 'Heteroaromatics · polycyclic / fused', leaves: [['indole', 'Indole'], ['quinoline', 'Quinoline'], ['purine', 'Purine']] },
  ] },
  { group: 'Functional', subgroups: [
    { name: 'Oxygen-containing', leaves: [['alcohol', 'Alcohol'], ['phenol', 'Phenol'], ['ether', 'Ether'], ['aldehyde', 'Aldehyde'], ['ketone', 'Ketone'], ['carboxylicAcid', 'Carboxylic acid'], ['ester', 'Ester'], ['anhydride', 'Anhydride'], ['acylHalide', 'Acyl halide']] },
    { name: 'Nitrogen-containing', leaves: [['amide', 'Amide'], ['amine', 'Amine'], ['nitrile', 'Nitrile'], ['nitro', 'Nitro compound'], ['imine', 'Imine']] },
    { name: 'Sulfur- and halogen-containing', leaves: [['thiol', 'Thiol'], ['sulfide', 'Sulfide'], ['sulfonicAcid', 'Sulfonic acid'], ['haloalkane', 'Haloalkane'], ['haloarene', 'Haloarene']] },
  ] },
  { group: 'Organometallic / main-group', subgroups: [
    { name: 'Main-group compounds and reagents', leaves: [['organolithium', 'Organolithium'], ['grignard', 'Grignard reagent'], ['silane', 'Silane'], ['phosphine', 'Phosphine'], ['borane', 'Borane']] },
  ] },
  { group: 'Biomolecules', subgroups: [
    { name: 'Carbohydrates', leaves: [['monosaccharide', 'Monosaccharide'], ['oligosaccharide', 'Oligosaccharide'], ['polysaccharide', 'Polysaccharide']] },
    { name: 'Amino acids, peptides, and proteins', leaves: [['aminoAcid', 'Amino acid'], ['peptide', 'Peptide'], ['protein', 'Protein']] },
    { name: 'Nucleosides, nucleotides, and nucleic acids', leaves: [['nucleoside', 'Nucleoside'], ['nucleotide', 'Nucleotide'], ['nucleicAcid', 'Nucleic acid']] },
    { name: 'Lipids and steroids', leaves: [['lipid', 'Lipid'], ['steroid', 'Steroid']] },
    { name: 'Terpenes and alkaloids', leaves: [['terpene', 'Terpene'], ['alkaloid', 'Alkaloid']] },
  ] },
  { group: 'Polymers', subgroups: [
    { name: 'Nomenclature approaches', leaves: [['structurePolymer', 'Structure-based'], ['sourcePolymer', 'Source-based']] },
    { name: 'Monomer and polymer names', leaves: [['monomerNames', 'Name the monomer'], ['polymerNames', 'Name the polymer']] },
  ] },
  { group: 'Specialized architectures', subgroups: [
    { name: 'Cages, rings, and host molecules', leaves: [['spiro', 'Spiro compounds'], ['bridged', 'Von Baeyer bridged systems'], ['cyclophane', 'Cyclophanes'], ['crownEther', 'Crown ethers'], ['cryptand', 'Cryptands']] },
    { name: 'Nanocarbons', leaves: [['fullerene', 'Fullerenes and nanocarbons']] },
  ] },
  { group: 'Inorganic / coordination', subgroups: [
    { name: 'Coordination and extended inorganic species', leaves: [['coordinationComplex', 'Coordination complexes'], ['organometallicCluster', 'Organometallic clusters'], ['polyoxometalate', 'Polyoxometalates']] },
  ] },
];

export const practiceTaxonomy = taxonomyGroups.map(({ group, subgroups }) => ({
  group,
  subgroups: subgroups.map(({ name, leaves }) => ({
    name,
    leaves: leaves.map(([id, label]) => ({ id, label })),
  })),
}));
