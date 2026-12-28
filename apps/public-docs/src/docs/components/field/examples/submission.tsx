import { useState } from 'react';
import { Button } from '@opnay/city-ds-react/button';
import { Field } from '@opnay/city-ds-react/field';
import { Input } from '@opnay/city-ds-react/input';

export default function FieldSubmissionExample() {
  const [name, setName] = useState('city-ds');
  const [error, setError] = useState('');
  const [savedName, setSavedName] = useState('');

  return (
    <form
      className="grid w-full max-w-sm gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSavedName('');

        if (!/^[a-z][a-z0-9-]{2,}$/.test(name)) {
          setError('소문자로 시작하는 3자 이상의 이름을 입력해 주세요.');
          return;
        }

        // 모의 저장 응답: 이미 사용 중인 이름입니다.
        if (name === 'city-ds') {
          setError('이미 사용 중인 이름이에요. 다른 이름을 입력해 주세요.');
          return;
        }

        setError('');
        setSavedName(name);
      }}
    >
      <Field.Root invalid={Boolean(error)} name="workspace">
        <Field.Label>작업 공간 이름</Field.Label>
        <Input
          required
          value={name}
          onChange={(event) => {
            setName(event.currentTarget.value);
            setError('');
            setSavedName('');
          }}
        />
        <Field.Description>소문자, 숫자, 하이픈을 사용해 주세요.</Field.Description>
        {error && <Field.Error match>{error}</Field.Error>}
      </Field.Root>
      <Button type="submit">저장</Button>
      <p role="status">{savedName ? `${savedName} 이름을 저장했어요.` : ''}</p>
    </form>
  );
}
