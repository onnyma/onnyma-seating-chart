export function Classroom() {
  return (
    <>
      <main>
        <div className="tools">
          <div className="modes viewpoint" role="group" aria-label="배치도 시점">
            <button id="studentView" aria-pressed="true">
              학생 시점
            </button>
            <button id="teacherView" aria-pressed="false">
              선생님 시점
            </button>
          </div>
          <div className="history" id="editHistory" hidden>
            <button className="step" id="undoSwap" aria-label="되돌리기" title="되돌리기" disabled>
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2" />
              </svg>
            </button>
            <button
              className="step"
              id="redoSwap"
              aria-label="다시 실행"
              title="다시 실행"
              disabled
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2" />
              </svg>
            </button>
          </div>
          <div className="modes" role="group" aria-label="작업 모드">
            <button id="swap" aria-pressed="false">
              교환 모드
            </button>
            <button id="editSeats" aria-pressed="true">
              기본 모드
            </button>
          </div>
        </div>
        <div className="drawing">
          <section className="sheet">
            <div className="phoneOnly" id="mapBar">
              <strong id="mobileCount"></strong>
              <div role="group" aria-label="배치도 크기">
                <button id="zoomOut" aria-label="축소">
                  −
                </button>
                <button id="fitMap">화면 맞춤</button>
                <button id="zoomIn" aria-label="확대">
                  +
                </button>
              </div>
            </div>
            <div id="mapViewport" role="region" aria-label="교실 배치도">
              <div id="plan">
                <div className="front">
                  <strong>선생님</strong>
                </div>
                <div className="gridarea">
                  <div id="colLabels" aria-hidden="true"></div>
                  <div id="rowLabels" aria-hidden="true"></div>
                  <div id="seatContainer"></div>
                </div>
              </div>
            </div>
            <div className="sheetFoot">
              <span id="mapHint" className="phoneOnly">
                ＋로 확대하고 손가락으로 밀어 이동하세요.
              </span>
              <div className="cycle">
                <b>클릭 순서</b>
                <div className="legend">
                  <span>좌석</span>
                  <span>제외</span>
                  <span>기둥</span>
                  <span>빈 공간</span>
                </div>
                <span className="returnSeat">→ 좌석</span>
              </div>
              <strong id="count"></strong>
            </div>
          </section>
        </div>
        <div id="phoneDock" className="phoneOnly">
          <button id="phoneSettings" aria-controls="controlPanel" aria-expanded="false">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="none"
              aria-hidden="true"
            >
              <path d="M2 6h4m5 0h11M2 18h11m5 0h4" />
              <circle cx="8.5" cy="6" r="2.5" />
              <circle cx="15.5" cy="18" r="2.5" />
            </svg>
            배치 설정
          </button>
          <button id="quickGenerate">랜덤 자리 배치</button>
          <span className="sheetCredit">© 2026 Heeseon Jeong</span>
        </div>
        <div id="saveWarning" role="alert"></div>
      </main>
    </>
  );
}
