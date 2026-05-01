const { pickAnswer, CV_DATA } = require('../automation/form-filler');

describe('pickAnswer — identity fields', () => {
  test('first name', () => expect(pickAnswer('first name')).toBe(CV_DATA.firstName));
  test('last name', () => expect(pickAnswer('last name')).toBe(CV_DATA.lastName));
  test('surname', () => expect(pickAnswer('surname')).toBe(CV_DATA.lastName));
  test('full name', () => expect(pickAnswer('full name')).toBe(CV_DATA.fullName));
  test('your name', () => expect(pickAnswer('your name')).toBe(CV_DATA.fullName));
  test('email', () => expect(pickAnswer('email address')).toBe(CV_DATA.email));
  test('phone number', () => expect(pickAnswer('phone number')).toBe(CV_DATA.phone));
  test('mobile', () => expect(pickAnswer('mobile')).toBe(CV_DATA.phone));
  test('tel', () => expect(pickAnswer('tel')).toBe(CV_DATA.phone));
  test('linkedin', () => expect(pickAnswer('linkedin profile')).toBe(`linkedin.com/in/${CV_DATA.linkedin}`));
  test('city', () => expect(pickAnswer('city')).toBe(CV_DATA.city));
  test('country', () => expect(pickAnswer('country')).toBe(CV_DATA.country));
  test('location', () => expect(pickAnswer('location')).toBe(CV_DATA.location));
  test('address', () => expect(pickAnswer('address')).toBe(CV_DATA.location));
});

describe('pickAnswer — professional fields', () => {
  test('years of experience', () => expect(pickAnswer('years of experience')).toBe(CV_DATA.yearsExperience));
  test('current title', () => expect(pickAnswer('current title')).toBe(CV_DATA.currentTitle));
  test('job title', () => expect(pickAnswer('job title')).toBe(CV_DATA.currentTitle));
  test('summary', () => expect(pickAnswer('summary')).toBe(CV_DATA.summary));
  test('cover letter', () => expect(pickAnswer('cover letter')).toBe(CV_DATA.summary));
  test('about yourself', () => expect(pickAnswer('about yourself')).toBe(CV_DATA.summary));
});

describe('pickAnswer — availability fields', () => {
  test('start date returns Immediately', () => expect(pickAnswer('start date')).toBe('Immediately'));
  test('available to start returns Immediately', () => expect(pickAnswer('available to start')).toBe('Immediately'));
  test('notice period returns 2 weeks', () => expect(pickAnswer('notice period')).toBe('2 weeks'));
});

describe('pickAnswer — sensitive / EEO fields', () => {
  test('salary returns empty string', () => expect(pickAnswer('salary expectation')).toBe(''));
  test('expected salary returns empty string', () => expect(pickAnswer('expected salary')).toBe(''));
  test('gender returns empty string', () => expect(pickAnswer('gender')).toBe(''));
  test('race returns Prefer not to say', () => expect(pickAnswer('race')).toBe('Prefer not to say'));
  test('ethnicity returns Prefer not to say', () => expect(pickAnswer('ethnicity')).toBe('Prefer not to say'));
  test('veteran returns Prefer not to say', () => expect(pickAnswer('veteran status')).toBe('Prefer not to say'));
  test('disability returns Prefer not to say', () => expect(pickAnswer('disability')).toBe('Prefer not to say'));
});

describe('pickAnswer — authorisation / flexibility fields', () => {
  test('visa returns Yes', () => expect(pickAnswer('do you have a visa')).toBe('Yes'));
  test('work permit returns Yes', () => expect(pickAnswer('work permit')).toBe('Yes'));
  test('authorised to work returns Yes', () => expect(pickAnswer('are you authorised to work')).toBe('Yes'));
  test('authorized to work (US spelling) returns Yes', () => expect(pickAnswer('are you authorized to work')).toBe('Yes'));
  test('relocation returns Yes', () => expect(pickAnswer('willing to relocate')).toBe('Yes'));
  test('remote returns Yes', () => expect(pickAnswer('remote work')).toBe('Yes'));
});

describe('pickAnswer — fallback behaviour', () => {
  test('returns first option when label is unrecognised and options provided', () => {
    expect(pickAnswer('preferred timezone', ['UTC', 'EST', 'PST'])).toBe('UTC');
  });

  test('returns empty string for unknown label with no options', () => {
    expect(pickAnswer('something completely unrecognised')).toBe('');
    expect(pickAnswer('something completely unrecognised', [])).toBe('');
  });

  test('label matching is case-insensitive', () => {
    expect(pickAnswer('FIRST NAME')).toBe(CV_DATA.firstName);
    expect(pickAnswer('Email Address')).toBe(CV_DATA.email);
    expect(pickAnswer('SALARY')).toBe('');
  });
});
