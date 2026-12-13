import StudentsManager from '@/Components/domain/StudentsManager';

export default function Index(props) {
    return <StudentsManager routePrefix="operator" {...props} />;
}
