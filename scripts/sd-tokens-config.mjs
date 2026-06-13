import StyleDictionary from 'style-dictionary';
import { register, getTransforms, expandTypesMap } from '@tokens-studio/sd-transforms';

register(StyleDictionary);

const sd = new StyleDictionary({
  source: ['./tokens/sd-*.json'],
  preprocessors: ['expand-composites'], // 복합 객체(Typography)를 낱개 속성으로 분리하는 전처리기
  platforms: {
    tailwindCss: {
      transforms: [
        'name/kebab',
        ...getTransforms() // Tokens Studio 기본 변환기 배열
      ],
      buildPath: 'app/',
      expand: true,
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          options: {
            outputReferences: true, 
          }
        }
      ]
    }
  }
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();