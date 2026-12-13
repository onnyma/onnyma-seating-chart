export function Toolbar() {
  return (
    <>
      <div id="toast" hidden>
        <svg
          width="19"
          height="19"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="8.5" />
          <path d="M6 10l3 3 5-6" />
        </svg>
        <div id="swapNotice" role="status" aria-atomic="true"></div>
        <button type="button" id="dismissToast" aria-label="알림 닫기">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </div>
      <header>
        <h1 className="logo">자리 배치도</h1>
        <nav>
          <div className="exportWrap">
            <button
              id="exportBtn"
              aria-label="내보내기"
              aria-expanded="false"
              aria-controls="exportList"
            >
              <svg
                className=""
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d="M12 15V2m-4 4 4-4 4 4M8 10H4v11h16V10h-4" />
              </svg>
              내보내기
            </button>
            <div id="exportList" hidden>
              <button id="pdf">PDF 다운로드</button>
              <button id="excel">엑셀 다운로드</button>
            </div>
          </div>
          <button id="openRecords" aria-label="저장 · 불러오기">
            <svg
              className=""
              aria-hidden="true"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d="M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 10h18" />
            </svg>
            저장 · 불러오기
          </button>
          <button className="mobile" id="settings">
            설정
          </button>
        </nav>
      </header>
    </>
  );
}
