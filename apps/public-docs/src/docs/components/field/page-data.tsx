import statesSource from './examples/states.tsx?raw';
import StatesExample from './examples/states';
import submissionSource from './examples/submission.tsx?raw';
import SubmissionExample from './examples/submission';
import { FieldPreview } from '../../preview-playgrounds/forms';
import { createPlaygroundSource } from '../../preview-playgrounds/source';
import type { ComponentPageData } from '../../types';

export const pageData = {
  featuredExampleId: 'field-playground',
  api: [
    {
      name: 'invalid',
      type: 'boolean',
      defaultValue: 'false',
      description: '연결된 Error와 control의 오류 상태를 표시합니다.',
    },
    {
      name: 'validationMode',
      type: "'onSubmit' | 'onBlur' | 'onChange'",
      defaultValue: 'onSubmit',
      description: 'Base UI가 필드를 검증하는 시점을 정합니다.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: '하위 제어를 사용할 수 없게 합니다.',
    },
    {
      name: 'Label / Description / Error',
      type: 'Field parts',
      description: '제어의 이름, 도움말, 검증 메시지를 연결합니다.',
    },
    {
      name: 'Control',
      type: 'Field.Control',
      description: '일반 Input이 아닌 사용자 정의 제어를 Field 문맥에 합성합니다.',
    },
  ],
  examples: [
    {
      Component: FieldPreview,
      configurable: true,
      coverage: [{ axis: 'preview', values: ['configurable'] }],
      description: '사이드바에서 오류와 비활성 상태를 조절합니다.',
      id: 'field-playground',
      filename: 'playground.tsx',
      source: createPlaygroundSource('@opnay/city-ds-react/field', 'Field'),
      title: 'Preview',
    },
    {
      Component: StatesExample,
      coverage: [
        { axis: 'invalid', values: ['false', 'true'] },
        { axis: 'disabled', values: ['false', 'true'] },
      ],
      description: '도움말, 오류, 비활성 상태를 제어와 함께 제공합니다.',
      id: 'field-states',
      filename: 'states.tsx',
      source: statesSource,
      title: '폼 제어 문맥',
    },
    {
      Component: SubmissionExample,
      coverage: [{ axis: 'interaction', values: ['submit', 'recovery'] }],
      description: '제출 검증과 모의 저장 오류를 표시하고 입력을 유지합니다.',
      id: 'field-submission',
      filename: 'submission.tsx',
      source: submissionSource,
      title: '제출과 오류 복구',
    },
  ],
  optionAxes: [
    { name: 'invalid', defaultValue: 'false', values: ['false', 'true'] },
    { name: 'disabled', defaultValue: 'false', values: ['false', 'true'] },
  ],
} satisfies ComponentPageData;
