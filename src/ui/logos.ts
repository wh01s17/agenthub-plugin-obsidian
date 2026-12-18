// Agent logos in their original colors, from Lobe Icons (https://github.com/lobehub/lobe-icons,
// MIT license). Converted from SVG to data so they render without innerHTML. Trademarks belong to
// their owners and are used only to identify each agent (ADR-028). Generated; do not edit by hand.

export interface SvgNode {
  tag: string;
  attrs: Record<string, string>;
  children?: SvgNode[];
}

export interface LogoData {
  viewBox: string;
  /** Root fill, e.g. `currentColor` for monochrome logos that follow the theme. */
  fill?: string | null;
  /** Root fill rule, e.g. `evenodd` for logos with holes. */
  fillRule?: string;
  children: SvgNode[];
}

export type LogoKey =
  'claude' | 'codex' | 'gemini' | 'opencode' | 'antigravity' | 'copilot' | 'grok';

export const LOGOS: Record<LogoKey, LogoData> = {
  claude: {
    viewBox: '0 0 24 24',
    fill: null,
    children: [
      {
        tag: 'path',
        attrs: {
          d: 'M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z',
          fill: '#D97757',
          'fill-rule': 'nonzero',
        },
      },
    ],
  },
  codex: {
    viewBox: '0 0 24 24',
    fill: null,
    children: [
      {
        tag: 'path',
        attrs: {
          d: 'M19.503 0H4.496A4.496 4.496 0 000 4.496v15.007A4.496 4.496 0 004.496 24h15.007A4.496 4.496 0 0024 19.503V4.496A4.496 4.496 0 0019.503 0z',
          fill: '#fff',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388zm3.482 10.565a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z',
          fill: 'url(#lobe-icons-codex-_R_0_)',
        },
      },
      {
        tag: 'defs',
        attrs: {},
        children: [
          {
            tag: 'linearGradient',
            attrs: {
              gradientUnits: 'userSpaceOnUse',
              id: 'lobe-icons-codex-_R_0_',
              x1: '12',
              x2: '12',
              y1: '3',
              y2: '21',
            },
            children: [
              {
                tag: 'stop',
                attrs: {
                  'stop-color': '#B1A7FF',
                },
              },
              {
                tag: 'stop',
                attrs: {
                  offset: '.5',
                  'stop-color': '#7A9DFF',
                },
              },
              {
                tag: 'stop',
                attrs: {
                  offset: '1',
                  'stop-color': '#3941FF',
                },
              },
            ],
          },
        ],
      },
    ],
  },
  gemini: {
    viewBox: '0 0 24 24',
    fill: null,
    children: [
      {
        tag: 'path',
        attrs: {
          d: 'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
          fill: '#3186FF',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
          fill: 'url(#lobe-icons-gemini-0-_R_0_)',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
          fill: 'url(#lobe-icons-gemini-1-_R_0_)',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
          fill: 'url(#lobe-icons-gemini-2-_R_0_)',
        },
      },
      {
        tag: 'defs',
        attrs: {},
        children: [
          {
            tag: 'linearGradient',
            attrs: {
              gradientUnits: 'userSpaceOnUse',
              id: 'lobe-icons-gemini-0-_R_0_',
              x1: '7',
              x2: '11',
              y1: '15.5',
              y2: '12',
            },
            children: [
              {
                tag: 'stop',
                attrs: {
                  'stop-color': '#08B962',
                },
              },
              {
                tag: 'stop',
                attrs: {
                  offset: '1',
                  'stop-color': '#08B962',
                  'stop-opacity': '0',
                },
              },
            ],
          },
          {
            tag: 'linearGradient',
            attrs: {
              gradientUnits: 'userSpaceOnUse',
              id: 'lobe-icons-gemini-1-_R_0_',
              x1: '8',
              x2: '11.5',
              y1: '5.5',
              y2: '11',
            },
            children: [
              {
                tag: 'stop',
                attrs: {
                  'stop-color': '#F94543',
                },
              },
              {
                tag: 'stop',
                attrs: {
                  offset: '1',
                  'stop-color': '#F94543',
                  'stop-opacity': '0',
                },
              },
            ],
          },
          {
            tag: 'linearGradient',
            attrs: {
              gradientUnits: 'userSpaceOnUse',
              id: 'lobe-icons-gemini-2-_R_0_',
              x1: '3.5',
              x2: '17.5',
              y1: '13.5',
              y2: '12',
            },
            children: [
              {
                tag: 'stop',
                attrs: {
                  'stop-color': '#FABC12',
                },
              },
              {
                tag: 'stop',
                attrs: {
                  offset: '.46',
                  'stop-color': '#FABC12',
                  'stop-opacity': '0',
                },
              },
            ],
          },
        ],
      },
    ],
  },
  opencode: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    fillRule: 'evenodd',
    children: [
      {
        tag: 'path',
        attrs: {
          d: 'M16 6H8v12h8V6zm4 16H4V2h16v20z',
        },
      },
    ],
  },
  antigravity: {
    viewBox: '0 0 24 24',
    fill: null,
    children: [
      {
        tag: 'mask',
        attrs: {
          height: '23',
          id: 'lobe-icons-antigravity-0-_R_0_',
          maskUnits: 'userSpaceOnUse',
          width: '24',
          x: '0',
          y: '1',
        },
        children: [
          {
            tag: 'path',
            attrs: {
              d: 'M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z',
              fill: '#fff',
            },
          },
        ],
      },
      {
        tag: 'g',
        attrs: {
          mask: 'url(#lobe-icons-antigravity-0-_R_0_)',
        },
        children: [
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-1-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M-1.018-3.992c-.408 3.591 2.686 6.89 6.91 7.37 4.225.48 7.98-2.043 8.387-5.633.408-3.59-2.686-6.89-6.91-7.37-4.225-.479-7.98 2.043-8.387 5.633z',
                  fill: '#FFE432',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-2-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M15.269 7.747c1.058 4.557 5.691 7.374 10.348 6.293 4.657-1.082 7.575-5.653 6.516-10.21-1.058-4.556-5.691-7.374-10.348-6.292-4.657 1.082-7.575 5.653-6.516 10.21z',
                  fill: '#FC413D',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-3-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M-12.443 10.804c1.338 4.703 7.36 7.11 13.453 5.378 6.092-1.733 9.947-6.95 8.61-11.652C8.282-.173 2.26-2.58-3.833-.848-9.925.884-13.78 6.1-12.443 10.804z',
                  fill: '#00B95C',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-4-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M-12.443 10.804c1.338 4.703 7.36 7.11 13.453 5.378 6.092-1.733 9.947-6.95 8.61-11.652C8.282-.173 2.26-2.58-3.833-.848-9.925.884-13.78 6.1-12.443 10.804z',
                  fill: '#00B95C',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-5-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M-7.608 14.703c3.352 3.424 9.126 3.208 12.896-.483 3.77-3.69 4.108-9.459.756-12.883C2.69-2.087-3.083-1.871-6.853 1.82c-3.77 3.69-4.108 9.458-.755 12.883z',
                  fill: '#00B95C',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-6-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M9.932 27.617c1.04 4.482 5.384 7.303 9.7 6.3 4.316-1.002 6.971-5.448 5.93-9.93-1.04-4.483-5.384-7.304-9.7-6.301-4.316 1.002-6.971 5.448-5.93 9.93z',
                  fill: '#3186FF',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-7-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M2.572-8.185C.392-3.329 2.778 2.472 7.9 4.771c5.122 2.3 11.042.227 13.222-4.63 2.18-4.855-.205-10.656-5.327-12.955-5.122-2.3-11.042-.227-13.222 4.63z',
                  fill: '#FBBC04',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-8-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M-3.267 38.686c-5.277-2.072 3.742-19.117 5.984-24.83 2.243-5.712 8.34-8.664 13.616-6.592 5.278 2.071 11.533 13.482 9.29 19.195-2.242 5.713-23.613 14.298-28.89 12.227z',
                  fill: '#3186FF',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-9-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M28.71 17.471c-1.413 1.649-5.1.808-8.236-1.878-3.135-2.687-4.531-6.201-3.118-7.85 1.412-1.649 5.1-.808 8.235 1.878s4.532 6.2 3.119 7.85z',
                  fill: '#749BFF',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-10-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M18.163 9.077c5.81 3.93 12.502 4.19 14.946.577 2.443-3.612-.287-9.727-6.098-13.658-5.81-3.931-12.502-4.19-14.946-.577-2.443 3.612.287 9.727 6.098 13.658z',
                  fill: '#FC413D',
                },
              },
            ],
          },
          {
            tag: 'g',
            attrs: {
              filter: 'url(#lobe-icons-antigravity-11-_R_0_)',
            },
            children: [
              {
                tag: 'path',
                attrs: {
                  d: 'M-.915 2.684c-1.44 3.473-.97 6.967 1.05 7.804 2.02.837 4.824-1.3 6.264-4.772 1.44-3.473.97-6.967-1.05-7.804-2.02-.837-4.824 1.3-6.264 4.772z',
                  fill: '#FFEE48',
                },
              },
            ],
          },
        ],
      },
      {
        tag: 'defs',
        attrs: {},
        children: [
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '17.587',
              id: 'lobe-icons-antigravity-1-_R_0_',
              width: '19.838',
              x: '-3.288',
              y: '-11.917',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '1.117',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '38.565',
              id: 'lobe-icons-antigravity-2-_R_0_',
              width: '38.9',
              x: '4.251',
              y: '-13.493',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '5.4',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '36.517',
              id: 'lobe-icons-antigravity-3-_R_0_',
              width: '40.955',
              x: '-21.889',
              y: '-10.592',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '4.591',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '36.517',
              id: 'lobe-icons-antigravity-4-_R_0_',
              width: '40.955',
              x: '-21.889',
              y: '-10.592',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '4.591',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '36.595',
              id: 'lobe-icons-antigravity-5-_R_0_',
              width: '36.632',
              x: '-19.099',
              y: '-10.278',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '4.591',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '34.087',
              id: 'lobe-icons-antigravity-6-_R_0_',
              width: '33.533',
              x: '.981',
              y: '8.758',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '4.363',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '35.276',
              id: 'lobe-icons-antigravity-7-_R_0_',
              width: '35.978',
              x: '-6.143',
              y: '-21.659',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '3.954',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '46.523',
              id: 'lobe-icons-antigravity-8-_R_0_',
              width: '45.114',
              x: '-11.96',
              y: '-.46',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '3.531',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '24.054',
              id: 'lobe-icons-antigravity-9-_R_0_',
              width: '25.094',
              x: '10.485',
              y: '.58',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '3.159',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '30.007',
              id: 'lobe-icons-antigravity-10-_R_0_',
              width: '33.508',
              x: '5.833',
              y: '-12.467',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '2.669',
                },
              },
            ],
          },
          {
            tag: 'filter',
            attrs: {
              'color-interpolation-filters': 'sRGB',
              filterUnits: 'userSpaceOnUse',
              height: '26.151',
              id: 'lobe-icons-antigravity-11-_R_0_',
              width: '22.194',
              x: '-8.355',
              y: '-8.876',
            },
            children: [
              {
                tag: 'feFlood',
                attrs: {
                  'flood-opacity': '0',
                  result: 'BackgroundImageFix',
                },
              },
              {
                tag: 'feBlend',
                attrs: {
                  in: 'SourceGraphic',
                  in2: 'BackgroundImageFix',
                  result: 'shape',
                },
              },
              {
                tag: 'feGaussianBlur',
                attrs: {
                  result: 'effect1_foregroundBlur_977_115',
                  stdDeviation: '3.303',
                },
              },
            ],
          },
        ],
      },
    ],
  },
  copilot: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    fillRule: 'evenodd',
    children: [
      {
        tag: 'path',
        attrs: {
          d: 'M19.245 5.364c1.322 1.36 1.877 3.216 2.11 5.817.622 0 1.2.135 1.592.654l.73.964c.21.278.323.61.323.955v2.62c0 .339-.173.669-.453.868C20.239 19.602 16.157 21.5 12 21.5c-4.6 0-9.205-2.583-11.547-4.258-.28-.2-.452-.53-.453-.868v-2.62c0-.345.113-.679.321-.956l.73-.963c.392-.517.974-.654 1.593-.654l.029-.297c.25-2.446.81-4.213 2.082-5.52 2.461-2.54 5.71-2.851 7.146-2.864h.198c1.436.013 4.685.323 7.146 2.864zm-7.244 4.328c-.284 0-.613.016-.962.05-.123.447-.305.85-.57 1.108-1.05 1.023-2.316 1.18-2.994 1.18-.638 0-1.306-.13-1.851-.464-.516.165-1.012.403-1.044.996a65.882 65.882 0 00-.063 2.884l-.002.48c-.002.563-.005 1.126-.013 1.69.002.326.204.63.51.765 2.482 1.102 4.83 1.657 6.99 1.657 2.156 0 4.504-.555 6.985-1.657a.854.854 0 00.51-.766c.03-1.682.006-3.372-.076-5.053-.031-.596-.528-.83-1.046-.996-.546.333-1.212.464-1.85.464-.677 0-1.942-.157-2.993-1.18-.266-.258-.447-.661-.57-1.108-.32-.032-.64-.049-.96-.05zm-2.525 4.013c.539 0 .976.426.976.95v1.753c0 .525-.437.95-.976.95a.964.964 0 01-.976-.95v-1.752c0-.525.437-.951.976-.951zm5 0c.539 0 .976.426.976.95v1.753c0 .525-.437.95-.976.95a.964.964 0 01-.976-.95v-1.752c0-.525.437-.951.976-.951zM7.635 5.087c-1.05.102-1.935.438-2.385.906-.975 1.037-.765 3.668-.21 4.224.405.394 1.17.657 1.995.657h.09c.649-.013 1.785-.176 2.73-1.11.435-.41.705-1.433.675-2.47-.03-.834-.27-1.52-.63-1.813-.39-.336-1.275-.482-2.265-.394zm6.465.394c-.36.292-.6.98-.63 1.813-.03 1.037.24 2.06.675 2.47.968.957 2.136 1.104 2.776 1.11h.044c.825 0 1.59-.263 1.995-.657.555-.556.765-3.187-.21-4.224-.45-.468-1.335-.804-2.385-.906-.99-.088-1.875.058-2.265.394zM12 7.615c-.24 0-.525.015-.84.044.03.16.045.336.06.526l-.001.159a2.94 2.94 0 01-.014.25c.225-.022.425-.027.612-.028h.366c.187 0 .387.006.612.028-.015-.146-.015-.277-.015-.409.015-.19.03-.365.06-.526a9.29 9.29 0 00-.84-.044z',
        },
      },
    ],
  },
  grok: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    fillRule: 'evenodd',
    children: [
      {
        tag: 'path',
        attrs: {
          d: 'M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815',
        },
      },
    ],
  },
};
