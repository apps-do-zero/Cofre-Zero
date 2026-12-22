# Padrão visual apps do zero

Este projeto é da marca **apps do zero**. Siga este padrão em toda tela, janela, componente e estilo que criar ou alterar, em qualquer tecnologia (web, PySide6, WPF). Não invente cores fora desta lista. Não defina fontes: use a fonte que o projeto já tem.

## Regras gerais

- Use o **tema escuro como padrão**. O tema claro é opcional; só crie se for pedido.
- Use o verde (`green`) com moderação: **um único botão principal por tela**, o anel de foco do teclado, itens marcados e o "_" depois do nome do app. Nunca pinte fundos grandes, títulos inteiros ou vários botões de verde.
- Texto sobre fundo verde é sempre `on-green` (#0d1117 no escuro). Nunca use branco sobre o verde no tema escuro.
- Nunca use gradientes, emoji na interface, sombras fortes ou faixas coloridas na lateral de cards.
- Escreva a interface em português do Brasil, falando com "você". Botões começam com verbo, em sentença: "Gerar senha", "Copiar", "Abrir pasta".
- Dê nome ao app no padrão **"<Coisa> Zero"** (ex.: Cofre Zero, Pasta Zero, Foco Zero).

## Cores

| Token | Escuro (padrão) | Claro | Onde usar |
| --- | --- | --- | --- |
| `bg` | #0d1117 | #f6f8fa | Fundo da janela ou página |
| `surface` | #161b22 | #ffffff | Cards, painéis, barra do topo |
| `surface-2` | #1f2630 | #eef1f4 | Fundo de campos, hover de itens |
| `line` | #2d3542 | #d0d7de | Divisores, borda de card |
| `line-strong` | #6b7689 | #8c959f | Borda de controles (campo, caixa de seleção, trilho do slider) |
| `ink` | #e6edf3 | #0d1117 | Texto principal |
| `ink-muted` | #9aa6b2 | #57606a | Texto secundário, ajuda, placeholder |
| `green` | #39ff14 | #1a7f37 | Botão principal, foco, marcado, "_" |
| `green-hover` | #7dff5e | #116329 | Hover do botão principal |
| `green-soft` | #12301a | #dafbe1 | Fundo de item selecionado ou badge verde |
| `on-green` | #0d1117 | #ffffff | Texto e ícone sobre `green` |
| `danger` | #ff6b6b | #cf222e | Erro, ação de apagar |
| `warning` | #ffb020 | #9a6700 | Aviso |
| `info` | #58a6ff | #0969da | Informação, link |

Guarde as cores num lugar só (variáveis CSS, `tema.py` ou `Tema.xaml`) com esses nomes. Nunca escreva o código da cor solto no meio do código.

## Medidas

- Espaços de 4 em 4: 4, 8, 12, 16, 24, 32 px. Padding de card 16, distância entre cards 24, margem da janela 32.
- Cantos: 4 px (caixa de seleção, badge), 6 px (botão, campo), 10 px (card, diálogo).
- Altura de botão e de campo: 40 px. Linha de caixa de seleção: no mínimo 32 px.

## Componentes

- **Botão principal:** fundo `green`, texto `on-green`, negrito, cantos 6. Hover: `green-hover` com brilho leve verde em volta. Só um por tela.
- **Botão comum:** fundo `surface-2`, borda `line-strong`, texto `ink`. Hover: borda `ink-muted`.
- **Botão discreto:** sem fundo e sem borda, texto `ink-muted`; no hover, fundo `surface-2` e texto `ink`.
- **Botão de apagar:** sem fundo, borda e texto `danger`.
- **Desativado:** 45% de opacidade, sem hover.
- **Campo de texto:** fundo `surface-2`, borda `line-strong`, cantos 6, rótulo em cima e ajuda embaixo em `ink-muted` e menor. Em foco: borda `green`. Com erro: borda `danger` e a ajuda explica o que fazer. Valor gerado ou para copiar (senha, caminho) fica maior (18 px).
- **Caixa de seleção:** quadrado de 20 px, cantos 4, borda `line-strong`, fundo `surface-2`. Marcada: fundo `green` com o visto em `on-green`. Rótulo à direita; exemplo curto embaixo em `ink-muted` (ex.: "A–Z").
- **Slider:** trilho de 6 px em `line-strong`, parte preenchida em `green`, botão redondo. Mostre sempre o valor atual ao lado.
- **Card:** fundo `surface`, borda `line`, cantos 10, padding 16, uma sombra suave. Título do card termina com "_" em `green` (ex.: "Opções_").
- **Badge:** texto pequeno com fundo `surface-2` e texto `ink-muted`; versão verde (`green-soft` + `green`) só para "ativo" ou "ok".
- **Medidor (força, progresso):** 4 barras; nível 1 `danger`, 2 `warning`, 3 `info`, 4 `green`. Escreva o nível em texto também, não só pela cor.
- **Barra do topo (obrigatória em todo app):** altura 56 px, fundo `surface`, linha `line` embaixo. À esquerda "</>" em `green` e o nome do app com "_" em `green` (ex.: "Cofre Zero_"). À direita, pequeno, "por apps do zero_" em `ink-muted` com "zero_" em `green`.
- **Título da janela:** "<Nome do app> · apps do zero".
- **Ícones:** Lucide, traço 1.75, tamanho 18 a 20 px, na cor do texto ao lado (`on-green` dentro do botão principal). Ícone sem texto só com dica (tooltip).
- **Foco do teclado:** contorno de 2 px em `green` com 2 px de folga. Nunca remova o foco sem colocar outro.
- **Atalhos:** dê atalho à ação principal (ex.: Ctrl+G) e mostre num badge.

## Web (CSS)

```css
:root, [data-theme="dark"] {
  --bg: #0d1117; --surface: #161b22; --surface-2: #1f2630;
  --line: #2d3542; --line-strong: #6b7689;
  --ink: #e6edf3; --ink-muted: #9aa6b2;
  --green: #39ff14; --green-hover: #7dff5e; --green-soft: #12301a; --on-green: #0d1117;
  --danger: #ff6b6b; --warning: #ffb020; --info: #58a6ff;
  --radius-sm: 4px; --radius-md: 6px; --radius-lg: 10px;
}
[data-theme="light"] {
  --bg: #f6f8fa; --surface: #ffffff; --surface-2: #eef1f4;
  --line: #d0d7de; --line-strong: #8c959f;
  --ink: #0d1117; --ink-muted: #57606a;
  --green: #1a7f37; --green-hover: #116329; --green-soft: #dafbe1; --on-green: #ffffff;
  --danger: #cf222e; --warning: #9a6700; --info: #0969da;
}
body { margin: 0; background: var(--bg); color: var(--ink); }
.btn { height: 40px; padding: 0 16px; border-radius: var(--radius-md); border: 1px solid var(--line-strong); background: var(--surface-2); color: var(--ink); cursor: pointer; }
.btn-primary { background: var(--green); border-color: var(--green); color: var(--on-green); font-weight: 600; }
.btn-primary:hover { background: var(--green-hover); box-shadow: 0 0 0 3px rgba(57,255,20,.22); }
.input { height: 40px; padding: 0 12px; border-radius: var(--radius-md); border: 1px solid var(--line-strong); background: var(--surface-2); color: var(--ink); }
.input:focus { border-color: var(--green); outline: none; }
.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 16px; box-shadow: 0 8px 24px rgba(0,0,0,.45); }
:focus-visible { outline: 2px solid var(--green); outline-offset: 2px; }
```

## PySide6 (QSS)

Crie `tema.py` com as cores num dicionário e aplique com `app.setStyleSheet(...)`. Marque o botão principal com `botao.setProperty("variant", "primary")`.

```css
QWidget { background: #0d1117; color: #e6edf3; }
QFrame#card { background: #161b22; border: 1px solid #2d3542; border-radius: 10px; }
QPushButton { background: #1f2630; color: #e6edf3; border: 1px solid #6b7689; border-radius: 6px; padding: 10px 16px; min-height: 20px; }
QPushButton:hover { border-color: #9aa6b2; }
QPushButton[variant="primary"] { background: #39ff14; color: #0d1117; border-color: #39ff14; font-weight: 600; }
QPushButton[variant="primary"]:hover { background: #7dff5e; }
QPushButton:disabled { color: #6b7689; border-color: #2d3542; }
QLineEdit, QSpinBox, QComboBox { background: #1f2630; color: #e6edf3; border: 1px solid #6b7689; border-radius: 6px; padding: 9px 12px; }
QLineEdit:focus, QSpinBox:focus, QComboBox:focus { border-color: #39ff14; }
QCheckBox { spacing: 8px; }
QCheckBox::indicator { width: 18px; height: 18px; border: 1.5px solid #6b7689; border-radius: 4px; background: #1f2630; }
QCheckBox::indicator:checked { background: #39ff14; border-color: #39ff14; }
QSlider::groove:horizontal { height: 6px; background: #6b7689; border-radius: 3px; }
QSlider::sub-page:horizontal { background: #39ff14; border-radius: 3px; }
QSlider::handle:horizontal { width: 16px; margin: -6px 0; border-radius: 8px; background: #e6edf3; border: 3px solid #39ff14; }
QLabel[muted="true"] { color: #9aa6b2; }
```

## WPF (ResourceDictionary)

Crie `Tema.xaml` e inclua em `App.xaml` (`<ResourceDictionary Source="Tema.xaml"/>`). Use sempre `{StaticResource ...}`, nunca cor solta.

```xml
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
  <SolidColorBrush x:Key="Bg" Color="#0D1117"/>
  <SolidColorBrush x:Key="Surface" Color="#161B22"/>
  <SolidColorBrush x:Key="Surface2" Color="#1F2630"/>
  <SolidColorBrush x:Key="Line" Color="#2D3542"/>
  <SolidColorBrush x:Key="LineStrong" Color="#6B7689"/>
  <SolidColorBrush x:Key="Ink" Color="#E6EDF3"/>
  <SolidColorBrush x:Key="InkMuted" Color="#9AA6B2"/>
  <SolidColorBrush x:Key="Green" Color="#39FF14"/>
  <SolidColorBrush x:Key="GreenHover" Color="#7DFF5E"/>
  <SolidColorBrush x:Key="GreenSoft" Color="#12301A"/>
  <SolidColorBrush x:Key="OnGreen" Color="#0D1117"/>
  <SolidColorBrush x:Key="Danger" Color="#FF6B6B"/>
  <SolidColorBrush x:Key="Warning" Color="#FFB020"/>
  <SolidColorBrush x:Key="Info" Color="#58A6FF"/>

  <Style TargetType="Window">
    <Setter Property="Background" Value="{StaticResource Bg}"/>
    <Setter Property="Foreground" Value="{StaticResource Ink}"/>
  </Style>

  <Style x:Key="AzButton" TargetType="Button">
    <Setter Property="Height" Value="40"/>
    <Setter Property="Padding" Value="16,0"/>
    <Setter Property="Background" Value="{StaticResource Surface2}"/>
    <Setter Property="Foreground" Value="{StaticResource Ink}"/>
    <Setter Property="BorderBrush" Value="{StaticResource LineStrong}"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="Button">
          <Border Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}"
                  BorderThickness="1" CornerRadius="6" Padding="{TemplateBinding Padding}">
            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
          </Border>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style x:Key="PrimaryButton" TargetType="Button" BasedOn="{StaticResource AzButton}">
    <Setter Property="Background" Value="{StaticResource Green}"/>
    <Setter Property="BorderBrush" Value="{StaticResource Green}"/>
    <Setter Property="Foreground" Value="{StaticResource OnGreen}"/>
    <Setter Property="FontWeight" Value="SemiBold"/>
    <Style.Triggers>
      <Trigger Property="IsMouseOver" Value="True">
        <Setter Property="Background" Value="{StaticResource GreenHover}"/>
      </Trigger>
    </Style.Triggers>
  </Style>

  <Style x:Key="AzTextBox" TargetType="TextBox">
    <Setter Property="Height" Value="40"/>
    <Setter Property="Padding" Value="12,0"/>
    <Setter Property="VerticalContentAlignment" Value="Center"/>
    <Setter Property="Background" Value="{StaticResource Surface2}"/>
    <Setter Property="Foreground" Value="{StaticResource Ink}"/>
    <Setter Property="BorderBrush" Value="{StaticResource LineStrong}"/>
    <Setter Property="CaretBrush" Value="{StaticResource Green}"/>
    <Style.Triggers>
      <Trigger Property="IsKeyboardFocused" Value="True">
        <Setter Property="BorderBrush" Value="{StaticResource Green}"/>
      </Trigger>
    </Style.Triggers>
  </Style>

  <Style x:Key="AzCard" TargetType="Border">
    <Setter Property="Background" Value="{StaticResource Surface}"/>
    <Setter Property="BorderBrush" Value="{StaticResource Line}"/>
    <Setter Property="BorderThickness" Value="1"/>
    <Setter Property="CornerRadius" Value="10"/>
    <Setter Property="Padding" Value="16"/>
  </Style>
</ResourceDictionary>
```

## Antes de entregar uma tela, confira

- Fundo `bg`, cards `surface`, campos `surface-2`.
- Só um botão verde na tela.
- Barra do topo com "</>", nome do app e "_" verdes.
- Nenhuma cor fora desta lista e nenhuma fonte nova.
- Todo texto legível (texto principal `ink`, secundário `ink-muted`).
