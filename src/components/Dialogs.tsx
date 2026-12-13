export function Dialogs() {
  return (
    <>
      <dialog className="rec" id="records" aria-labelledby="recTitle">
        <button className="dialogClose" aria-label="닫기" data-dismiss="">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
        <div className="recActions">
          <h3 id="recTitle">배치 기록</h3>
        </div>
        <p>현재 배치 저장</p>
        <input type="text" maxLength={80} id="recordTitle" aria-label="기록 이름" />
        <div className="recActions">
          <button className="accent" id="saveRecord">
            기록 저장
          </button>
          <button id="saveFile">파일로 저장</button>
          <button id="loadFile">파일 불러오기</button>
        </div>
        <input type="file" accept=".json,application/json" hidden id="importRecord" />
        <small>
          기록은 이 브라우저에 저장됩니다. 다른 기기에서 열거나 백업하려면 파일로 저장하세요. JSON
          파일에 이름과 팀 구성이 포함됩니다.
        </small>
        <div role="status" id="recordNote"></div>
        <h4>저장한 배치</h4>
        <div id="recordList"></div>
      </dialog>
      <dialog className="rec" id="recordConfirm" aria-labelledby="confirmText">
        <button className="dialogClose" aria-label="닫기" data-dismiss="">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
        <p id="confirmText"></p>
        <div className="recActions">
          <button autoFocus data-dismiss="">
            취소
          </button>
          <button className="accent" id="acceptRecord">
            확인
          </button>
        </div>
      </dialog>
      <dialog id="issueDialog" aria-labelledby="issueTitle" aria-describedby="issueText">
        <button className="dialogClose" aria-label="닫기" data-dismiss="">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
        <h3 id="issueTitle"></h3>
        <p id="issueText" style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}></p>
        <div>
          <button className="btn btn-primary" autoFocus data-dismiss="">
            확인
          </button>
        </div>
      </dialog>
      <dialog id="shuffleDialog" aria-labelledby="shuffleTitle" aria-describedby="shuffleDesc">
        <button className="dialogClose" aria-label="닫기" data-dismiss="">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
        <h3 id="shuffleTitle">자리를 다시 배치할까요?</h3>
        <p id="shuffleDesc">
          이미 배정된 자리가 있어요. 다시 배치하면 기존 배정 결과를 되돌릴 수 없습니다.
        </p>
        <div>
          <button autoFocus className="btn btn-outline" data-dismiss="">
            취소
          </button>
          <button className="btn btn-primary" id="confirmShuffle">
            다시 배치
          </button>
        </div>
      </dialog>
      <dialog id="resetDialog" aria-labelledby="resetTitle">
        <button className="dialogClose" aria-label="닫기" data-dismiss="">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
        <h3 id="resetTitle">초기화할 항목을 선택하세요</h3>
        <label>
          <input type="radio" name="scope" value="results" defaultChecked />
          <span>
            배정 결과<small>현재 좌석의 배정만 지워요. 교실 구성과 명단, 조건은 유지해요.</small>
          </span>
        </label>
        <label>
          <input type="radio" name="scope" value="room" />
          <span>
            교실 구성
            <small>
              가로 10칸 × 세로 4칸을 모두 좌석으로 설정하고 통로를 복원해요. 사라지는 좌석의 인원은
              빈자리로 옮겨요. 팀이 떨어질 수 있어요.
            </small>
          </span>
        </label>
        <label>
          <input type="radio" name="scope" value="all" />
          <span>
            전체 초기화
            <small>배정 결과와 변경한 설정을 지우고 빈 명단과 기본 교실로 돌아가요.</small>
          </span>
        </label>
        <p>저장한 배치 기록은 유지돼요.</p>
        <p id="resetError" role="alert"></p>
        <div>
          <button autoFocus data-dismiss="">
            취소
          </button>
          <button className="btn-primary" id="applyReset">
            초기화
          </button>
        </div>
      </dialog>
    </>
  );
}
