const SHEET_MEMBERS = 'Members';
const SHEET_SETTINGS = 'Settings';

function doGet(e) {
  try {
    const action = String(e.parameter.action || 'settings');

    if (action === 'settings') {
      return jsonResponse(getSettings_());
    }

    if (action === 'member') {
      const name = String(e.parameter.name || '').trim();
      const phoneCode = onlyDigits_(String(e.parameter.phoneCode || '')).slice(-4);
      return jsonResponse({ member: findMember_(name, phoneCode) });
    }

    return jsonResponse({ ok: false, message: 'Unknown action' });
  } catch (error) {
    return jsonResponse({ ok: false, message: error.message || 'Server error' });
  }
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');

    if (payload.type === 'event') {
      return jsonResponse(saveEvent_(payload));
    }

    if (payload.type === 'ministry') {
      return jsonResponse(saveMinistry_(payload));
    }

    return jsonResponse({ ok: false, message: 'Unknown save type' });
  } catch (error) {
    return jsonResponse({ ok: false, message: error.message || 'Server error' });
  }
}

function getSettings_() {
  const sheet = getSheet_(SHEET_SETTINGS);
  const values = sheet.getDataRange().getValues();
  const rows = values.slice(1);
  const map = {};

  rows.forEach(function(row) {
    const key = String(row[0] || '').trim();
    if (key) {
      map[key] = row[1];
    }
  });

  return {
    noticeImage: String(map.notice_image || ''),
    event1Title: String(map.event1_title || '7월5일 참석 가능'),
    event1Location: String(map.event1_location || ''),
    event2Title: String(map.event2_title || '7월11일 참석 가능'),
    event2Location: String(map.event2_location || ''),
    ministryApplyOpen: parseBoolean_(map.ministry_apply_open, true),
    confirmOpen: parseBoolean_(map.setting_confirm_open, false),
    ministryList: splitList_(map.ministry_list),
  };
}

function findMember_(name, phoneCode) {
  if (!name || !phoneCode) {
    return null;
  }

  const table = getMemberTable_();
  const nameIndex = requireColumn_(table, '이름');
  const phoneIndex = requireColumn_(table, '연락처');

  for (let i = 0; i < table.rows.length; i += 1) {
    const row = table.rows[i];
    const rowName = String(row[nameIndex] || '').trim();
    const rowPhoneCode = onlyDigits_(String(row[phoneIndex] || '')).slice(-4);

    if (rowName === name && rowPhoneCode === phoneCode) {
      return rowToMember_(table.headers, row);
    }
  }

  return null;
}

function saveEvent_(payload) {
  const table = getMemberTable_();
  const rowNumber = findRowNumberById_(table, payload.id);

  setMemberCellAny_(table, rowNumber, ['7월5일 참석 가능', '7월 5일 참석 가능'], Boolean(payload.event1));
  setMemberCellAny_(table, rowNumber, ['7월11일 참석 가능', '7월 11일 참석 가능'], Boolean(payload.event2));
  setMemberCellAny_(table, rowNumber, ['참석불가', '참석 불가'], Boolean(payload.unavailable));
  setMemberCellAny_(table, rowNumber, ['설명회 신청 수정일', '설명회신청 수정일'], nowKst_());

  return { ok: true, member: getMemberByRowNumber_(rowNumber) };
}

function saveMinistry_(payload) {
  const table = getMemberTable_();
  const rowNumber = findRowNumberById_(table, payload.id);

  setMemberCell_(table, rowNumber, '신청 팀', String(payload.ministry || '').trim());
  setMemberCell_(table, rowNumber, '신청 사유', String(payload.reason || '').trim());
  setMemberCell_(table, rowNumber, '사역 신청 수정일', nowKst_());

  return { ok: true, member: getMemberByRowNumber_(rowNumber) };
}

function getMemberByRowNumber_(rowNumber) {
  const table = getMemberTable_();
  const row = table.sheet.getRange(rowNumber, 1, 1, table.headers.length).getValues()[0];
  return rowToMember_(table.headers, row);
}

function getMemberTable_() {
  const sheet = getSheet_(SHEET_MEMBERS);
  const values = sheet.getDataRange().getValues();
  const headers = values[0].map(function(header) {
    return String(header || '').trim();
  });
  const indexByHeader = {};

  headers.forEach(function(header, index) {
    if (header) {
      indexByHeader[header] = index;
    }
  });

  return {
    sheet,
    headers,
    rows: values.slice(1),
    indexByHeader,
  };
}

function findRowNumberById_(table, id) {
  const idIndex = requireColumn_(table, 'id');
  const targetId = String(id);

  for (let i = 0; i < table.rows.length; i += 1) {
    if (String(table.rows[i][idIndex]) === targetId) {
      return i + 2;
    }
  }

  throw new Error('Member not found');
}

function setMemberCell_(table, rowNumber, header, value) {
  const index = requireColumn_(table, header);
  table.sheet.getRange(rowNumber, index + 1).setValue(value);
}

function setMemberCellAny_(table, rowNumber, headers, value) {
  const index = requireAnyColumn_(table, headers);
  table.sheet.getRange(rowNumber, index + 1).setValue(value);
}

function requireColumn_(table, header) {
  const index = table.indexByHeader[header];

  if (index === undefined) {
    throw new Error('Missing column: ' + header + ' / existing: ' + table.headers.join(', '));
  }

  return index;
}

function requireAnyColumn_(table, headers) {
  for (let i = 0; i < headers.length; i += 1) {
    const index = table.indexByHeader[headers[i]];
    if (index !== undefined) {
      return index;
    }
  }

  throw new Error('Missing column: ' + headers.join(' or ') + ' / existing: ' + table.headers.join(', '));
}

function rowToMember_(headers, row) {
  const member = {};

  headers.forEach(function(header, index) {
    if (header) {
      member[header] = row[index];
    }
  });

  return member;
}

function getSheet_(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);

  if (!sheet) {
    throw new Error('Missing sheet: ' + name);
  }

  return sheet;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function splitList_(value) {
  return String(value || '')
    .split(/[\n,]/)
    .map(function(item) {
      return item.trim();
    })
    .filter(Boolean);
}

function parseBoolean_(value, fallback) {
  if (value === true || value === false) {
    return value;
  }

  const normalized = String(value || '').trim().toLowerCase();

  if (!normalized) {
    return fallback;
  }

  return ['true', 'yes', 'y', '1', 'open', 'on', '참', '가능'].indexOf(normalized) > -1;
}

function onlyDigits_(value) {
  return String(value || '').replace(/\D/g, '');
}

function nowKst_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
}
