# Elfo Branco — corpo 3D procedural

**Etapa atual:** corpo humanoide 3D básico, construído por código com geometrias Three.js.

## O que foi criado

- Tronco tridimensional com tórax, cintura e quadril.
- Volumes de braços, antebraços, coxas e pernas.
- Volumes esféricos para ombros, cotovelos, quadris, joelhos, mãos e pés.
- Pescoço e volume básico de cabeça.
- Alternância visual entre o corpo 3D e o esqueleto de referência.

## Como acompanha a animação

As malhas dos membros são filhas dos grupos de segmento já posicionados pelo IK existente. O tronco e os volumes das articulações são atualizados a partir das posições das juntas a cada quadro. A lógica de movimento, câmera, joystick e terreno não foi alterada.

## Limite técnico desta etapa

Este é um corpo 3D modular, formado por malhas reais com volume; ainda não é uma única malha contínua nem um `THREE.SkinnedMesh` com pesos de influência. As junções e deformações serão refinadas nas próximas etapas, depois de validar proporções e acompanhamento do movimento.

A cabeça ainda é uma forma básica. Rosto, orelhas, cabelo, mãos detalhadas, pés e shorts serão construídos em etapas posteriores.


## Refinamento anatômico do tronco

- Volumes 3D discretos para os peitorais, acompanhando a inclinação do tórax.
- Seis volumes abdominais sutis e volumes laterais para a transição do abdômen.
- Os detalhes são reposicionados a partir das juntas do rig a cada atualização; não usam imagens 2D.
- Esta ainda é uma anatomia modular por volumes, não uma malha contínua nem um `SkinnedMesh`.


## Anatomia dos braços

- Deltoides volumétricos alinhados entre ombros e cotovelos a cada atualização do rig.
- Massas 3D sutis para bíceps e tríceps nos braços superiores.
- Volumes longitudinais para os grupos musculares dos antebraços.
- Os músculos dos braços são filhos dos segmentos IK, portanto acompanham as animações existentes sem alterar o controlador.


## Anatomia das pernas

- Volumes 3D discretos para quadríceps e músculos posteriores das duas coxas.
- Volumes para a parte posterior e lateral das panturrilhas.
- Patelas volumétricas acompanham a posição e a orientação dos joelhos do rig.
- Os músculos são filhos dos segmentos IK correspondentes; as patelas seguem as juntas atualizadas a cada quadro.
- Nenhuma animação, velocidade, câmera, joystick ou terreno foi alterado.
- A anatomia continua modular, formada por volumes 3D independentes; a união em uma malha contínua e o skinning serão etapas posteriores.
